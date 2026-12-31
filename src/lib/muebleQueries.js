import { gql } from '@apollo/client'

export const GET_MUEBLE_CONFIG = gql`
  query GetMuebleConfig {
    ambients {
      id key name outdoor defaultHeightCm defaultWallFinishKey defaultFloorFinishKey illustrationUrl available order
    }
    wallTypes {
      id key name shape defaultLengthsCm ambients illustrationUrl defaultWidthCm defaultHeightCm available order
    }
    wallFinishes {
      id key name kind colorHex textureUrl scope available order
    }
    floorFinishes {
      id key name kind colorHex textureUrl scope available order
    }
    furnitureDesigns {
      id key name glbUrl thumbnailUrl widthCm heightCm depthCm price mount scope available order
      colorParts { key label options { name hex } }
    }
  }
`

export const MUEBLE_SPACE_FIELDS = `
  space {
    heightCm lengthsCm
    ambient { key name outdoor }
    layout { key name shape }
    walls { index label lengthCm finish { key name kind colorHex textureUrl } }
    floorFinish { key name kind colorHex textureUrl }
  }
  wallSnapshots { wallIndex url }
`

export const GET_DRAFT_MUEBLE_ORDER = gql`
  query GetDraftMuebleOrder($code: String!) {
    draftMuebleOrder(code: $code) {
      id code widthCm heightCm totalPrice snapshotImageUrl status expiresAt createdAt
      wallType { key name }
      wallFinish { key name kind colorHex textureUrl }
      items { designKey name glbUrl xCm yCm price mount wallIndex floorXCm floorZCm rotationDeg widthCm heightCm depthCm colors { part label name hex } }
      ${MUEBLE_SPACE_FIELDS}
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
  mutation GetMuebleUploadUrl($filename: String!, $contentType: String!, $contentLength: Int!) {
    getMuebleUploadUrl(filename: $filename, contentType: $contentType, contentLength: $contentLength) {
      uploadUrl publicUrl key
    }
  }
`
