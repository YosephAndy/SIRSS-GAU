'use client'

import { useCallback, useState } from 'react'

type AsyncState<T> = {
  data: T | null
  isLoading: boolean
  error: string | null
}

export function useAsync<T>() {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    isLoading: false,
    error: null,
  })

  const execute = useCallback(async (asyncFn: () => Promise<T>) => {
    setState({ data: null, isLoading: true, error: null })
    try {
      const result = await asyncFn()
      setState({ data: result, isLoading: false, error: null })
      return result
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setState({ data: null, isLoading: false, error: errorMessage })
      throw err
    }
  }, [])

  const reset = useCallback(() => {
    setState({ data: null, isLoading: false, error: null })
  }, [])

  return { ...state, execute, reset }
}
