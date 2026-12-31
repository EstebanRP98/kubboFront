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
  mutation GetCharmUploadUrl($filename: String!, $contentType: String!, $contentLength: Int!) {
    getCharmUploadUrl(filename: $filename, contentType: $contentType, contentLength: $contentLength) {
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

// ── Mueble: pedidos ──────────────────────────────────────────────
export const GET_PENDING_MUEBLE_ORDERS = gql`
  query GetPendingMuebleOrders {
    adminPendingMuebleOrders {
      id code widthCm heightCm totalPrice snapshotImageUrl status expiresAt createdAt
      wallType { key name }
      wallFinish { key name kind colorHex textureUrl }
      items { designKey name glbUrl xCm yCm price mount wallIndex floorXCm floorZCm rotationDeg widthCm heightCm depthCm colors { part label name hex } }
      space {
        heightCm lengthsCm
        ambient { key name outdoor }
        layout { key name shape }
        walls { index label lengthCm finish { key name kind colorHex textureUrl } }
        floorFinish { key name kind colorHex textureUrl }
      }
      wallSnapshots { wallIndex url }
    }
  }
`

export const GET_CONFIRMED_MUEBLE_ORDERS = gql`
  query GetConfirmedMuebleOrders {
    adminConfirmedMuebleOrders {
      id code totalPrice snapshotImageUrl adminNotes itemsDescription confirmedAt muebleSnapshot
      wallSnapshots { wallIndex url }
    }
  }
`

export const CONFIRM_MUEBLE_ORDER = gql`
  mutation ConfirmMuebleOrder($code: String!, $adminNotes: String) {
    confirmMuebleOrder(code: $code, adminNotes: $adminNotes) {
      id code confirmedAt
    }
  }
`

export const DELETE_DRAFT_MUEBLE_ORDER = gql`
  mutation DeleteDraftMuebleOrder($code: String!) {
    deleteDraftMuebleOrder(code: $code)
  }
`

// ── Mueble: catálogo ──────────────────────────────────────────────
export const GET_ADMIN_MUEBLE_CATALOG = gql`
  query GetAdminMuebleCatalog {
    adminAmbients {
      id key name outdoor defaultHeightCm defaultWallFinishKey defaultFloorFinishKey illustrationUrl available order
    }
    adminWallTypes {
      id key name shape defaultLengthsCm ambients illustrationUrl defaultWidthCm defaultHeightCm available order
    }
    adminWallFinishes {
      id key name kind colorHex textureUrl scope available order
    }
    adminFloorFinishes {
      id key name kind colorHex textureUrl scope available order
    }
    adminFurnitureDesigns {
      id key name glbUrl thumbnailUrl widthCm heightCm depthCm price mount scope available order
      colorParts { key label options { name hex } }
    }
  }
`

export const CREATE_WALL_TYPE = gql`
  mutation CreateWallType($input: WallTypeInput!) {
    createWallType(input: $input) { id key name }
  }
`
export const UPDATE_WALL_TYPE = gql`
  mutation UpdateWallType($id: ID!, $input: WallTypeInput!) {
    updateWallType(id: $id, input: $input) { id key name }
  }
`
export const DELETE_WALL_TYPE = gql`
  mutation DeleteWallType($id: ID!) { deleteWallType(id: $id) }
`

export const CREATE_WALL_FINISH = gql`
  mutation CreateWallFinish($input: WallFinishInput!) {
    createWallFinish(input: $input) { id key name kind colorHex textureUrl }
  }
`
export const UPDATE_WALL_FINISH = gql`
  mutation UpdateWallFinish($id: ID!, $input: WallFinishInput!) {
    updateWallFinish(id: $id, input: $input) { id key name kind colorHex textureUrl }
  }
`
export const DELETE_WALL_FINISH = gql`
  mutation DeleteWallFinish($id: ID!) { deleteWallFinish(id: $id) }
`
export const GET_WALL_FINISH_TEXTURE_UPLOAD_URL = gql`
  mutation GetWallFinishTextureUploadUrl($filename: String!, $contentType: String!, $contentLength: Int!) {
    getWallFinishTextureUploadUrl(filename: $filename, contentType: $contentType, contentLength: $contentLength) {
      uploadUrl publicUrl key
    }
  }
`

export const CREATE_FURNITURE_DESIGN = gql`
  mutation CreateFurnitureDesign($input: FurnitureDesignInput!) {
    createFurnitureDesign(input: $input) { id key name glbUrl thumbnailUrl }
  }
`
export const UPDATE_FURNITURE_DESIGN = gql`
  mutation UpdateFurnitureDesign($id: ID!, $input: FurnitureDesignInput!) {
    updateFurnitureDesign(id: $id, input: $input) { id key name glbUrl thumbnailUrl }
  }
`
export const DELETE_FURNITURE_DESIGN = gql`
  mutation DeleteFurnitureDesign($id: ID!) { deleteFurnitureDesign(id: $id) }
`
export const GET_FURNITURE_GLB_UPLOAD_URL = gql`
  mutation GetFurnitureGlbUploadUrl($filename: String!, $contentType: String!, $contentLength: Int!) {
    getFurnitureGlbUploadUrl(filename: $filename, contentType: $contentType, contentLength: $contentLength) {
      uploadUrl publicUrl key
    }
  }
`
export const GET_FURNITURE_THUMBNAIL_UPLOAD_URL = gql`
  mutation GetFurnitureThumbnailUploadUrl($filename: String!, $contentType: String!, $contentLength: Int!) {
    getFurnitureThumbnailUploadUrl(filename: $filename, contentType: $contentType, contentLength: $contentLength) {
      uploadUrl publicUrl key
    }
  }
`

// ── Mueble: ambientes y pisos (VISION.md Parte 3) ────────────────
export const CREATE_AMBIENT = gql`
  mutation CreateAmbient($input: AmbientInput!) {
    createAmbient(input: $input) { id key name }
  }
`
export const UPDATE_AMBIENT = gql`
  mutation UpdateAmbient($id: ID!, $input: AmbientInput!) {
    updateAmbient(id: $id, input: $input) { id key name }
  }
`
export const DELETE_AMBIENT = gql`
  mutation DeleteAmbient($id: ID!) { deleteAmbient(id: $id) }
`

export const CREATE_FLOOR_FINISH = gql`
  mutation CreateFloorFinish($input: FloorFinishInput!) {
    createFloorFinish(input: $input) { id key name kind colorHex textureUrl scope }
  }
`
export const UPDATE_FLOOR_FINISH = gql`
  mutation UpdateFloorFinish($id: ID!, $input: FloorFinishInput!) {
    updateFloorFinish(id: $id, input: $input) { id key name kind colorHex textureUrl scope }
  }
`
export const DELETE_FLOOR_FINISH = gql`
  mutation DeleteFloorFinish($id: ID!) { deleteFloorFinish(id: $id) }
`
export const GET_FLOOR_FINISH_TEXTURE_UPLOAD_URL = gql`
  mutation GetFloorFinishTextureUploadUrl($filename: String!, $contentType: String!, $contentLength: Int!) {
    getFloorFinishTextureUploadUrl(filename: $filename, contentType: $contentType, contentLength: $contentLength) {
      uploadUrl publicUrl key
    }
  }
`
