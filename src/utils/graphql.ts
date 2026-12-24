import type { Request } from '@playwright/test'
import { env } from '@env'

// GraphQL sends every operation to one URL, so a route tells them apart by the operation name.
// Match by origin and path: a glob like '**/graphql' has to match the whole URL, so it misses GET queries
// (?query=...), and a path check alone would also catch a third party's /graphql.
export const isGraphql = (url: URL) => url.origin === new URL(env.baseURL).origin && url.pathname === '/graphql'

// Queries may go over GET (name in the URL, no body); mutations go over POST (name in the JSON body)
export const graphqlOperation = (request: Request) =>
  request.method() === 'GET'
    ? new URL(request.url()).searchParams.get('operationName')
    : (request.postDataJSON() as { operationName?: string } | null)?.operationName
