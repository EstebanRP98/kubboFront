import { gql } from '@apollo/client'

export const GET_COLLAR_CONFIG = gql`
  query GetCollarConfig {
    collarColors {
      id key name lightHex darkHex showFirst available order
    }
    collarDesigns {
      id name degTop degBottom available order
    }
    collarCharms {
      id key name category categories imageUrl showFirst available order
    }
    collarCharmCategories {
      id name order available
    }
    collarPricing {
      id basePrice charmPrice letterPrice maxCharms maxLetters whatsappNumber
    }
  }
`

export const GET_DRAFT_ORDER = gql`
  query GetDraftOrder($code: String!) {
    draftOrder(code: $code) {
      id code size totalPrice snapshotImageUrl status expiresAt createdAt
      collarColor { key name lightHex darkHex }
      collarDesign { name degTop degBottom }
      items { type key name imageUrl color order }
    }
  }
`

export const GET_COLLAR_PRICING = gql`
  query GetCollarPricing {
    collarPricing {
      id basePrice charmPrice letterPrice maxCharms maxLetters whatsappNumber
    }
  }
`

export const CREATE_DRAFT_ORDER = gql`
  mutation CreateDraftOrder($input: CreateDraftOrderInput!) {
    createDraftOrder(input: $input) {
      id code totalPrice expiresAt
    }
  }
`

export const GET_UPLOAD_URL = gql`
  mutation GetUploadUrl($filename: String!, $contentType: String!) {
    getUploadUrl(filename: $filename, contentType: $contentType) {
      uploadUrl publicUrl key
    }
  }
`
