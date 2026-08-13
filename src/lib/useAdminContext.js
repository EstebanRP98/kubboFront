'use client'

/**
 * Returns the Apollo context object with the admin Authorization header.
 * Pass this as the `context` option in useMutation / useQuery calls
 * that require admin authentication.
 *
 * Example:
 *   const adminContext = useAdminContext()
 *   const [mutate] = useMutation(SOME_MUTATION, { context: adminContext })
 */
export function useAdminContext() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null
  return token
    ? { headers: { authorization: `Bearer ${token}` } }
    : {}
}
