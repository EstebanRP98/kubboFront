import { gql } from '@apollo/client'

export const ADMIN_LOGIN = gql`
  mutation AdminLogin($username: String!, $password: String!) {
    adminLogin(username: $username, password: $password) {
      token username
    }
  }
`

export const GET_PENDING_ORDERS = gql`
  query GetPendingOrders {
    adminPendingOrders {
      id code size totalPrice snapshotImageUrl status expiresAt createdAt
      collarColor { key name lightHex darkHex }
      collarDesign { name }
      items { type key name imageUrl color order }
    }
  }
`

export const GET_CONFIRMED_ORDERS = gql`
  query GetConfirmedOrders {
    adminConfirmedOrders {
      id code totalPrice snapshotImageUrl adminNotes itemsDescription confirmedAt collarSnapshot
    }
  }
`

export const CONFIRM_ORDER = gql`
  mutation ConfirmOrder($code: String!, $adminNotes: String) {
    confirmOrder(code: $code, adminNotes: $adminNotes) {
      id code confirmedAt
    }
  }
`

export const DELETE_DRAFT_ORDER = gql`
  mutation DeleteDraftOrder($code: String!) {
    deleteDraftOrder(code: $code)
  }
`

export const GET_ADMIN_CATALOG = gql`
  query GetAdminCatalog {
    adminCollarColors {
      id key name lightHex darkHex showFirst available order
    }
    collarDesigns {
      id name degTop degBottom available order
    }
    adminCollarCharms {
      id key name category categories imageUrl showFirst available order
    }
    adminCharmCategories {
      id name order available
    }
    collarPricing {
      id basePrice charmPrice letterPrice maxCharms maxLetters whatsappNumber
    }
  }
`

export const CREATE_CHARM_CATEGORY = gql`
  mutation CreateCharmCategory($name: String!, $order: Int) {
    createCharmCategory(name: $name, order: $order) { id name order }
  }
`
export const RENAME_CHARM_CATEGORY = gql`
  mutation RenameCharmCategory($id: ID!, $name: String!) {
    renameCharmCategory(id: $id, name: $name) { id name order }
  }
`
export const DELETE_CHARM_CATEGORY = gql`
  mutation DeleteCharmCategory($id: ID!) {
    deleteCharmCategory(id: $id)
  }
`

export const UPDATE_COLLAR_PRICING = gql`
  mutation UpdateCollarPricing($input: UpdateCollarPricingInput!) {
    updateCollarPricing(input: $input) {
      id basePrice charmPrice letterPrice maxCharms maxLetters whatsappNumber
    }
  }
`

export const CREATE_COLLAR_COLOR = gql`
  mutation CreateCollarColor($input: CollarColorInput!) {
    createCollarColor(input: $input) { id key name lightHex darkHex }
  }
`
export const UPDATE_COLLAR_COLOR = gql`
  mutation UpdateCollarColor($id: ID!, $input: CollarColorInput!) {
    updateCollarColor(id: $id, input: $input) { id key name lightHex darkHex }
  }
`
export const DELETE_COLLAR_COLOR = gql`
  mutation DeleteCollarColor($id: ID!) { deleteCollarColor(id: $id) }
`

export const CREATE_COLLAR_DESIGN = gql`
  mutation CreateCollarDesign($input: CollarDesignInput!) {
    createCollarDesign(input: $input) { id name degTop degBottom }
  }
`
export const UPDATE_COLLAR_DESIGN = gql`
  mutation UpdateCollarDesign($id: ID!, $input: CollarDesignInput!) {
    updateCollarDesign(id: $id, input: $input) { id name degTop degBottom }
  }
`
export const DELETE_COLLAR_DESIGN = gql`
  mutation DeleteCollarDesign($id: ID!) { deleteCollarDesign(id: $id) }
`

export const CREATE_COLLAR_CHARM = gql`
  mutation CreateCollarCharm($input: CollarCharmInput!) {
    createCollarCharm(input: $input) { id key name category imageUrl }
  }
`
export const UPDATE_COLLAR_CHARM = gql`
  mutation UpdateCollarCharm($id: ID!, $input: CollarCharmInput!) {
    updateCollarCharm(id: $id, input: $input) { id key name category imageUrl }
  }
`
export const DELETE_COLLAR_CHARM = gql`
  mutation DeleteCollarCharm($id: ID!) { deleteCollarCharm(id: $id) }
`

export const GET_CHARM_UPLOAD_URL = gql`
  mutation GetCharmUploadUrl($filename: String!, $contentType: String!) {
    getCharmUploadUrl(filename: $filename, contentType: $contentType) {
      uploadUrl publicUrl key
    }
  }
`

export const SET_COLLAR_CHARM_AVAILABLE = gql`
  mutation SetCollarCharmAvailable($id: ID!, $available: Boolean!) {
    setCollarCharmAvailable(id: $id, available: $available) {
      id available
    }
  }
`

export const SET_CHARM_CATEGORY_AVAILABLE = gql`
  mutation SetCharmCategoryAvailable($id: ID!, $available: Boolean!) {
    setCharmCategoryAvailable(id: $id, available: $available) {
      id available
    }
  }
`
