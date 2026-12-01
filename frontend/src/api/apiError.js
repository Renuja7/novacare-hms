/**
 * Error thrown by every API function (real and mock), in the same shape as the
 * backend error response (see docs/PROJECT-SPEC.md, section 6).
 */
export class ApiError extends Error {
  constructor({ status = 0, message = 'Something went wrong', fieldErrors = {}, path = '' } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors ?? {}
    this.path = path
  }
}

/** Converts an axios error into an ApiError. */
export function toApiError(error) {
  if (error instanceof ApiError) return error

  const response = error?.response
  if (!response) {
    return new ApiError({
      status: 0,
      message: 'Cannot reach the server. Check your connection and try again.',
    })
  }

  const body = response.data ?? {}
  return new ApiError({
    status: response.status,
    message: body.message || response.statusText || 'Something went wrong',
    fieldErrors: body.fieldErrors ?? {},
    path: body.path ?? '',
  })
}
