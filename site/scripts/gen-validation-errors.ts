/**
 * Genera validation-errors.csv con 50 casos de error de validación
 * para el formulario de alta de cliente (ClientForm / createClientSchema).
 *
 * Uso: npx tsx scripts/gen-validation-errors.ts
 */

import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

interface Row {
  caso: number
  categoria: string
  fullName: string
  email: string
  phone: string
  medicalNotes: string
  campo_con_error: string
  mensaje_esperado: string
}

const rows: Row[] = [
  // ─── fullName: campo vacío (1–10) ──────────────────────────────────────────
  { caso: 1,  categoria: 'fullName_vacio',       fullName: '',           email: '',                   phone: '',          medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 2,  categoria: 'fullName_vacio',       fullName: '',           email: 'valid@mail.com',     phone: '',          medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 3,  categoria: 'fullName_vacio',       fullName: '',           email: '',                   phone: '+549111',   medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 4,  categoria: 'fullName_vacio',       fullName: '   ',        email: '',                   phone: '',          medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 5,  categoria: 'fullName_vacio',       fullName: '\t',         email: '',                   phone: '',          medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 6,  categoria: 'fullName_vacio',       fullName: '',           email: 'otro@mail.com',      phone: '+549222',   medicalNotes: 'Alergia', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 7,  categoria: 'fullName_vacio',       fullName: '',           email: 'x@x.com',            phone: '',          medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 8,  categoria: 'fullName_vacio',       fullName: '',           email: '',                   phone: '1234',      medicalNotes: 'Medicación', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 9,  categoria: 'fullName_vacio',       fullName: '',           email: 'a@b.io',             phone: '555',       medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 10, categoria: 'fullName_vacio',       fullName: '',           email: 'test@test.com',      phone: '',          medicalNotes: 'Piel sensible', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },

  // ─── fullName: 1 sólo carácter (11–20) ────────────────────────────────────
  { caso: 11, categoria: 'fullName_muy_corto',   fullName: 'A',          email: '',                   phone: '',          medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 12, categoria: 'fullName_muy_corto',   fullName: 'Z',          email: 'z@mail.com',         phone: '',          medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 13, categoria: 'fullName_muy_corto',   fullName: '1',          email: '',                   phone: '+549333',   medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 14, categoria: 'fullName_muy_corto',   fullName: '-',          email: '',                   phone: '',          medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 15, categoria: 'fullName_muy_corto',   fullName: '.',          email: 'a@b.com',            phone: '',          medicalNotes: 'Alergia', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 16, categoria: 'fullName_muy_corto',   fullName: 'ñ',          email: '',                   phone: '',          medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 17, categoria: 'fullName_muy_corto',   fullName: 'é',          email: 'e@m.io',             phone: '',          medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 18, categoria: 'fullName_muy_corto',   fullName: 'X',          email: '',                   phone: '+549444',   medicalNotes: 'Psoriasis', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 19, categoria: 'fullName_muy_corto',   fullName: 'M',          email: 'm@test.com',         phone: '11 1111',   medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },
  { caso: 20, categoria: 'fullName_muy_corto',   fullName: '0',          email: '',                   phone: '',          medicalNotes: '', campo_con_error: 'fullName', mensaje_esperado: 'Ingresá al menos 2 caracteres' },

  // ─── email: formato inválido con fullName válido (21–40) ──────────────────
  { caso: 21, categoria: 'email_invalido',       fullName: 'Ana López',   email: 'notanemail',        phone: '',          medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 22, categoria: 'email_invalido',       fullName: 'Carlos Ruiz', email: 'falta-arroba.com',  phone: '',          medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 23, categoria: 'email_invalido',       fullName: 'Lucía Sosa',  email: '@sinusuario.com',   phone: '',          medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 24, categoria: 'email_invalido',       fullName: 'Pedro Díaz',  email: 'user@',             phone: '',          medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 25, categoria: 'email_invalido',       fullName: 'Marta Gil',   email: 'user@nodot',        phone: '+549555',   medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 26, categoria: 'email_invalido',       fullName: 'Jorge Vera',  email: 'user @mail.com',    phone: '',          medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 27, categoria: 'email_invalido',       fullName: 'Rosa Paz',    email: 'user@mail .com',    phone: '',          medicalNotes: 'Alergia al níquel', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 28, categoria: 'email_invalido',       fullName: 'Tomás Rey',   email: 'user@@mail.com',    phone: '',          medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 29, categoria: 'email_invalido',       fullName: 'Nora Cruz',   email: 'plaintext',         phone: '+549666',   medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 30, categoria: 'email_invalido',       fullName: 'Diego Mora',  email: '.user@mail.com',    phone: '',          medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 31, categoria: 'email_invalido',       fullName: 'Elena Font',  email: 'user.@mail.com',    phone: '',          medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 32, categoria: 'email_invalido',       fullName: 'Pablo Lara',  email: 'user@mail..com',    phone: '',          medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 33, categoria: 'email_invalido',       fullName: 'Sara Vega',   email: 'user@-mail.com',    phone: '+549777',   medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 34, categoria: 'email_invalido',       fullName: 'Luis Reyes',  email: 'user@mail-.com',    phone: '',          medicalNotes: 'Medicación diaria', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 35, categoria: 'email_invalido',       fullName: 'Iris Pino',   email: 'us er@mail.com',    phone: '',          medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 36, categoria: 'email_invalido',       fullName: 'Rita Cano',   email: 'user@',             phone: '+549888',   medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 37, categoria: 'email_invalido',       fullName: 'Iván Rojas',  email: 'a@b',               phone: '',          medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 38, categoria: 'email_invalido',       fullName: 'Gema Solís',  email: 'user@[127.0.0.1]',  phone: '',          medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 39, categoria: 'email_invalido',       fullName: 'Hugo Ríos',   email: 'あ@mail.com',        phone: '',          medicalNotes: '', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },
  { caso: 40, categoria: 'email_invalido',       fullName: 'Vera Luna',   email: 'user@mail,com',     phone: '+549999',   medicalNotes: 'Piel atópica', campo_con_error: 'email', mensaje_esperado: 'Email inválido' },

  // ─── ambos campos inválidos (41–50) ───────────────────────────────────────
  { caso: 41, categoria: 'ambos_invalidos',      fullName: '',            email: 'notanemail',        phone: '',          medicalNotes: '', campo_con_error: 'fullName+email', mensaje_esperado: 'Ingresá al menos 2 caracteres | Email inválido' },
  { caso: 42, categoria: 'ambos_invalidos',      fullName: 'X',           email: 'falta-arroba',      phone: '',          medicalNotes: '', campo_con_error: 'fullName+email', mensaje_esperado: 'Ingresá al menos 2 caracteres | Email inválido' },
  { caso: 43, categoria: 'ambos_invalidos',      fullName: '',            email: '@sinusuario',       phone: '+549000',   medicalNotes: '', campo_con_error: 'fullName+email', mensaje_esperado: 'Ingresá al menos 2 caracteres | Email inválido' },
  { caso: 44, categoria: 'ambos_invalidos',      fullName: 'A',           email: 'user@nodot',        phone: '',          medicalNotes: '', campo_con_error: 'fullName+email', mensaje_esperado: 'Ingresá al menos 2 caracteres | Email inválido' },
  { caso: 45, categoria: 'ambos_invalidos',      fullName: '',            email: 'plaintext',         phone: '',          medicalNotes: 'Alergia', campo_con_error: 'fullName+email', mensaje_esperado: 'Ingresá al menos 2 caracteres | Email inválido' },
  { caso: 46, categoria: 'ambos_invalidos',      fullName: '1',           email: 'mal@',              phone: '+549111',   medicalNotes: '', campo_con_error: 'fullName+email', mensaje_esperado: 'Ingresá al menos 2 caracteres | Email inválido' },
  { caso: 47, categoria: 'ambos_invalidos',      fullName: '',            email: 'user @host.com',    phone: '',          medicalNotes: 'Psoriasis severa', campo_con_error: 'fullName+email', mensaje_esperado: 'Ingresá al menos 2 caracteres | Email inválido' },
  { caso: 48, categoria: 'ambos_invalidos',      fullName: ' ',           email: 'a@b',               phone: '',          medicalNotes: '', campo_con_error: 'fullName+email', mensaje_esperado: 'Ingresá al menos 2 caracteres | Email inválido' },
  { caso: 49, categoria: 'ambos_invalidos',      fullName: '',            email: 'user..double@m.io', phone: '+549222',   medicalNotes: '', campo_con_error: 'fullName+email', mensaje_esperado: 'Ingresá al menos 2 caracteres | Email inválido' },
  { caso: 50, categoria: 'ambos_invalidos',      fullName: 'B',           email: 'nodominio@',        phone: '',          medicalNotes: 'Medicación antihist.', campo_con_error: 'fullName+email', mensaje_esperado: 'Ingresá al menos 2 caracteres | Email inválido' },
]

// ─── Generar CSV ──────────────────────────────────────────────────────────────

function escapeCsv(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n') || value.includes(' ')) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

const headers = ['caso', 'categoria', 'fullName', 'email', 'phone', 'medicalNotes', 'campo_con_error', 'mensaje_esperado']

const csvLines = [
  headers.join(','),
  ...rows.map((r) =>
    [
      r.caso,
      escapeCsv(r.categoria),
      escapeCsv(r.fullName),
      escapeCsv(r.email),
      escapeCsv(r.phone),
      escapeCsv(r.medicalNotes),
      escapeCsv(r.campo_con_error),
      escapeCsv(r.mensaje_esperado),
    ].join(','),
  ),
]

const outPath = resolve(import.meta.dirname, '../public/validation-errors.csv')
writeFileSync(outPath, csvLines.join('\n'), 'utf-8')

console.log(`✅ CSV generado: ${outPath}`)
console.log(`   ${rows.length} casos de validación`)
console.log(`   Categorías: fullName_vacio (10), fullName_muy_corto (10), email_invalido (20), ambos_invalidos (10)`)
