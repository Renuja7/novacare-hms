import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Runs an async function when the dependencies change and returns its state.
 *
 * const { data, error, loading, reload } = useAsync(() => getPublicDoctors({ q }), [q])
 *
 * "loading" is derived from the request key, so no state is set synchronously
 * inside the effect, and an old response never overwrites a newer one.
 */
export function useAsync(asyncFn, deps) {
  const [reloadCount, setReloadCount] = useState(0)
  const requestKey = `${JSON.stringify(deps)}#${reloadCount}`
  const [result, setResult] = useState({ key: null, data: undefined, error: null })

  // Always call the latest function without re-running the request on every render
  const asyncFnRef = useRef(asyncFn)
  useEffect(() => {
    asyncFnRef.current = asyncFn
  })

  useEffect(() => {
    let active = true
    asyncFnRef
      .current()
      .then((data) => {
        if (active) setResult({ key: requestKey, data, error: null })
      })
      .catch((error) => {
        if (active) setResult({ key: requestKey, data: undefined, error })
      })
    return () => {
      active = false
    }
  }, [requestKey])

  const reload = useCallback(() => setReloadCount((count) => count + 1), [])
  const loading = result.key !== requestKey

  return {
    data: loading ? undefined : result.data,
    error: loading ? null : result.error,
    loading,
    reload,
  }
}
