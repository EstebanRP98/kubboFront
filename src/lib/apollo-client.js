// src/lib/apollo-client.js
'use client'

import { ApolloClient, InMemoryCache } from '@apollo/client'

const client = new ApolloClient({
  uri: process.env.NEXT_PUBLIC_GRAPHQL_URL || 'https://px9avjzacw.us-east-1.awsapprunner.com/graphql',
  cache: new InMemoryCache(),
})

export default client
