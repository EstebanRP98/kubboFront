import { gql } from '@apollo/client'

export const GET_MUEBLE_CONFIG = gql`
  query GetMuebleConfig {
    wallTypes {
      id key name illustrationUrl defaultWidthCm defaultHeightCm available order
    }
    wallFinishes {
      id key name kind colorHex textureUrl available order
    }
    furnitureDesigns {
      id key name glbUrl thumbnailUrl widthCm heightCm depthCm price available order
    }
  }
`

export const GET_DRAFT_MUEBLE_ORDER = gql`
  query GetDraftMuebleOrder($code: String!) {
    draftMuebleOrder(code: $code) {
      id code widthCm heightCm totalPrice snapshotImageUrl status expiresAt createdAt
      wallType { key name }
      wallFinish { key name kind colorHex textureUrl }
      items { designKey name glbUrl xCm yCm price }
    }
  }
`

export const CREATE_DRAFT_MUEBLE_ORDER = gql`
  mutation CreateDraftMuebleOrder($input: CreateDraftMuebleOrderInput!) {
    createDraftMuebleOrder(input: $input) {
      id code totalPrice expiresAt
    }
  }
`

export const GET_MUEBLE_UPLOAD_URL = gql`
  mutation GetMuebleUploadUrl($filename: String!, $contentType: String!) {
    getMuebleUploadUrl(filename: $filename, contentType: $contentType) {
      uploadUrl publicUrl key
    }
  }
`
