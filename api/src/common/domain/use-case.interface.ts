/**
 * Generic use case interface.
 * All Use Cases in the application layer must implement this interface.
 *
 * @template TInput - Input type (command/query object)
 * @template TOutput - Output type
 */
export interface UseCase<TInput, TOutput> {
  execute(input: TInput): Promise<TOutput>;
}
