# US-111 — Facturación y Pagos

> **Fase:** 1 — Setup & Fundaciones
> **Disciplinas:** Backend · Frontend · UX Writing
> **Estimación:** 8 puntos (BE: 4 · FE: 3 · UX: 1)
> **Prioridad:** 🔴 Crítica
> **Depende de:** US-109 (los pagos se registran sobre un appointment existente), US-105/106 (comisiones están configuradas por artista en la membresía)
> **Habilita:** US-114 (Reportes usa datos de pagos para volumen de transacciones)

---

## Historia

**Como** founder o artista del estudio,
**quiero** registrar los pagos recibidos por un turno y ver el resumen financiero por sesión,
**para** tener control del ingreso real del estudio y calcular las comisiones por artista.

---

## Contexto de Producto

> El pago en Negroni no es facturación electrónica — es registro interno de lo que se cobró por cada sesión. En v1 no hay integración con Stripe ni MercadoPago (eso es Fase 4). El modelo es simple: un appointment puede tener uno o más pagos parciales (seña + saldo, o pago único), con método de pago configurable.
>
> **Comisiones:** la lógica de cálculo toma el `commissionPct` de la `StudioMembership` del artista asignado al appointment. En v1 el cálculo es informativo (se muestra en la UI) pero no genera ningún registro contable ni pago automático.
>
> La infraestructura de dominio (`Payment` entity, use cases, controller) ya existe. Esta US cubre la UI completa y el cálculo de comisiones.

---

## Criterios de Aceptación

1. Founder y artistas pueden registrar un pago para un appointment con: monto, método de pago y fecha opcional.
2. Los métodos de pago soportados son: efectivo (`cash`), tarjeta (`card`), transferencia (`transfer`), cripto (`crypto`).
3. Un appointment puede tener múltiples pagos (pago parcial / seña + saldo).
4. El sistema lista todos los pagos de un appointment con subtotal y total cobrado.
5. En la vista del appointment, se muestra el monto total cobrado vs. el presupuesto total del turno.
6. El sistema calcula y muestra la comisión del artista basada en el `commissionPct` de su membresía.
7. El cálculo de comisión es: `totalCobrado × commissionPct / 100` (sobre lo cobrado, no sobre el presupuesto).

---

## Tareas — Backend

### Contexto: infraestructura existente

`Payment` entity, `CreatePaymentUseCase`, `FindPaymentsByAppointmentUseCase` y `BillingController` ya existen. Esta US agrega:
- Soporte del método `crypto` en el enum (el código actual solo tiene `cash | card | transfer`)
- Endpoint de resumen financiero del appointment (total cobrado + comisión calculada)
- Tests de integración

### Actualizar `Payment` entity y DTO

- [ ] Agregar `'crypto'` al tipo `PaymentMethod` en `domain/billing/payment.entity.ts`:
  ```ts
  export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'crypto';
  ```
- [ ] Actualizar `METHODS` en `infrastructure/billing/http/dto/create-payment.dto.ts`:
  ```ts
  const METHODS: PaymentMethod[] = ['cash', 'card', 'transfer', 'crypto'];
  ```
- [ ] Generar migración si el enum está persistido como `check constraint` en la DB

### Nuevo Use Case: `GetAppointmentSummaryUseCase`

- [ ] Crear `application/billing/use-cases/get-appointment-summary.use-case.ts`:
  - Input: `{ appointmentId: string; studioId: string }`
  - Recuperar todos los payments del appointment
  - Recuperar el appointment para obtener `artistId` y `totalAmount`
  - Recuperar la `StudioMembership` del artista para obtener `commissionPct`
  - Calcular:
    - `totalPaid`: suma de todos los `payment.amount`
    - `balance`: `appointment.totalAmount - totalPaid` (puede ser negativo si se cobró de más)
    - `artistCommission`: `totalPaid × commissionPct / 100`
    - `studioShare`: `totalPaid - artistCommission`
  - Retornar el resumen

### Actualizar `BillingController`

- [ ] Agregar endpoint de resumen:
  ```ts
  @Get()
  summary(
    @Param('studioId') studioId: string,
    @Param('appointmentId') appointmentId: string,
  ) {
    // devuelve payments + resumen financiero
  }
  ```
  > Nota: el endpoint GET ya existe para listar payments — agregar el resumen en la respuesta o crear un endpoint `/summary` separado.

### Testing

- [ ] `CreatePaymentUseCase`:
  - ✅ Pago con método `cash` → creado correctamente
  - ✅ Pago con método `crypto` → creado correctamente
  - ✅ Monto negativo o cero → `BadRequestException`
- [ ] `GetAppointmentSummaryUseCase`:
  - ✅ Sin pagos → `totalPaid: 0`, `balance: totalAmount`
  - ✅ Con pagos parciales → `totalPaid` correcto, `artistCommission` calculada
  - ✅ Artista con `commissionPct: 0` → `artistCommission: 0`, todo al estudio
  - ✅ Artista con `commissionPct: 100` → todo al artista

---

## Contrato de API

```
POST /api/v1/studios/:studioId/appointments/:appointmentId/payments
Authorization: Bearer <accessToken>

Body:
{
  "amount": 5000,
  "method": "transfer",
  "paidAt": "2026-04-15T15:30:00.000Z"  // opcional
}

→ 201 Created
{
  "data": {
    "id": "uuid",
    "appointmentId": "uuid",
    "amount": 5000,
    "method": "transfer",
    "paidAt": "2026-04-15T15:30:00.000Z",
    "createdAt": "2026-04-15T15:31:00.000Z"
  }
}
```

```
GET /api/v1/studios/:studioId/appointments/:appointmentId/payments
Authorization: Bearer <accessToken>

→ 200 OK
{
  "data": {
    "payments": [
      { "id": "uuid", "amount": 5000, "method": "transfer", "paidAt": "...", "createdAt": "..." }
    ],
    "summary": {
      "totalPaid": 5000,
      "totalAmount": 25000,
      "balance": 20000,
      "commissionPct": 70,
      "artistCommission": 3500,
      "studioShare": 1500
    }
  }
}
```

---

## Tareas — Frontend

### Estructura de la feature

```
site/src/features/appointments/
├── components/
│   ├── payment-form.tsx              ← formulario registrar pago (modal)
│   ├── payment-item.tsx              ← fila de pago en la lista
│   ├── payment-method-badge.tsx      ← badge del método de pago
│   └── financial-summary.tsx         ← resumen: cobrado / pendiente / comisión
└── hooks/
    ├── use-payments.ts               ← useQuery: GET /appointments/:id/payments
    └── use-create-payment.ts         ← useMutation: POST
```

### Tipos

- [ ] Crear o extender `site/src/types/billing.ts`:
  ```ts
  export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'crypto';

  export interface Payment {
    id: string;
    appointmentId: string;
    amount: number;
    method: PaymentMethod;
    paidAt: string | undefined;
    createdAt: string;
  }

  export interface AppointmentSummary {
    totalPaid: number;
    totalAmount: number | undefined;
    balance: number | undefined;
    commissionPct: number;
    artistCommission: number;
    studioShare: number;
  }
  ```

### Schema de validación

- [ ] `features/appointments/schemas.ts` (extender):
  ```ts
  export const createPaymentSchema = z.object({
    amount: z.number().min(0.01, 'El monto debe ser mayor a cero'),
    method: z.enum(['cash', 'card', 'transfer', 'crypto']),
    paidAt: z.string().optional(),
  });
  ```

### Hooks

- [ ] `use-payments.ts`:
  - `useQuery({ queryKey: ['payments', appointmentId], ... })`
  - Retorna `{ payments, summary }`

- [ ] `use-create-payment.ts`:
  - `useMutation` → POST
  - `onSuccess`: invalidar `['payments', appointmentId]` + cerrar modal + toast

### Componentes

- [ ] `payment-method-badge.tsx`:
  - Labels: `cash` → "Efectivo", `card` → "Tarjeta", `transfer` → "Transferencia", `crypto` → "Cripto"

- [ ] `payment-item.tsx`:
  - Monto formateado en ARS, badge del método, fecha del pago

- [ ] `financial-summary.tsx`:
  - Card con: "Cobrado: $X", "Pendiente: $Y", "Comisión artista (Z%): $W", "Para el estudio: $V"
  - Barra de progreso: cobrado/total
  - Solo visible para el founder (el artista ve solo su comisión)

- [ ] `payment-form.tsx`:
  - Select de método de pago con íconos
  - Input de monto (con formato ARS)
  - DateTimePicker opcional para `paidAt`
  - CTA "Registrar pago"

### Integración en AppointmentDetail

- [ ] Crear `site/src/pages/appointment-detail-page.tsx` (nueva página):
  - Header con datos del appointment (artista, cliente, fecha, estado)
  - Sección "Pagos" con lista de `PaymentItem` y botón "Registrar pago"
  - Componente `FinancialSummary` en panel lateral o al pie
  - Ruta: `/agenda/:id`

- [ ] Agregar ruta en `App.tsx`: `{ path: '/agenda/:id', element: <AppointmentDetailPage /> }`
- [ ] Actualizar `AppointmentCard` para que el click navegue a `/agenda/:id`

---

## Tareas — UX Writing

### Formulario de registro de pago

| Elemento | ❌ No usar | ✅ Usar |
|---|---|---|
| Título | "Nuevo pago" | "Registrar pago" |
| Label amount | "Monto" | "Monto cobrado" |
| Label method | "Método" | "Método de pago" |
| Label paidAt | "Fecha" | "Fecha del cobro (opcional)" |
| CTA | "Guardar" | "Registrar pago" |

### Labels de método de pago

| Valor | ✅ Label en UI |
|---|---|
| `cash` | "Efectivo" |
| `card` | "Tarjeta" |
| `transfer` | "Transferencia" |
| `crypto` | "Cripto" |

### Resumen financiero

| Elemento | ✅ Usar |
|---|---|
| Total cobrado | "Cobrado hasta ahora" |
| Pendiente | "Pendiente de cobro" |
| Comisión artista | "Comisión del artista (X%)" |
| Parte del estudio | "Para el estudio" |

### Toast de éxito

| ✅ Usar |
|---|
| "Pago registrado." |

---

## Notas técnicas

- Los montos se almacenan como `decimal` en la DB — en la UI formatear con separador de miles y símbolo `$` (ARS en v1).
- La comisión es **informativa** en v1 — no genera asientos contables ni pagos automáticos.
- El campo `receiptUrl` en `Payment` entity existe pero en v1 no se expone en la UI (la carga de comprobantes es Fase 2).
- El acceso al resumen financiero completo es solo para el founder. El artista ve solo su comisión y los pagos del appointment (no el `studioShare`).

---

## Definición de Terminado (DoD)

- [ ] `POST /payments` registra pagos con los 4 métodos incluyendo `crypto`
- [ ] `GET /payments` retorna la lista de pagos + el resumen financiero calculado
- [ ] La comisión del artista se calcula correctamente sobre el total cobrado
- [ ] Tests unitarios de `CreatePaymentUseCase` y `GetAppointmentSummaryUseCase` pasan en CI
- [ ] `PaymentForm` se puede completar y enviar desde el navegador
- [ ] `FinancialSummary` muestra los datos correctos en la ficha del appointment
- [ ] El artista solo ve su comisión, no el desglose completo del estudio
- [ ] Al registrar un pago, la lista y el resumen se actualizan sin recargar la página
