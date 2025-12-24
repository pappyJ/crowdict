import { BaseException } from '@app/errors';

export type OkResponse<T> = { ok: true; value: T };
export type ErrResponse<E = BaseException> = { ok: false; error: E };

export type Result<T, E = BaseException> = OkResponse<T> | ErrResponse<E>;

// Helper functions for creating Result objects
export const Result = {
  OK,
  ERR,
};
export function OK<T>(value: T): OkResponse<T> {
  return { ok: true, value };
}

export function ERR<E = BaseException>(error: E): ErrResponse<E> {
  return { ok: false, error };
}

export function AssertValue<T>(result: Result<T>): T {
  if (!result.ok) throw result.error;
  return result.value;
}
export interface ApiResponse<T = unknown> {
  message: string;
  data: T;
}

export function CtrlOKResponse<T>(value: T) {
  return {
    data: value,
  };
}
