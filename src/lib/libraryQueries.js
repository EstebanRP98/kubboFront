import { gql } from '@apollo/client'

// Biblioteca «Inspírate con MyKubbo» (VISION.md Parte 4, §39–§42). Nunca trae precios.

const LIBRARY_CARD_FIELDS = `
  id slug title creatorName creatorInstagram ambientKey ambientName coverUrl
`

export const GET_LIBRARY_DESIGNS = gql`
  query GetLibraryDesigns($ambientKey: String, $creator: String, $limit: Int, $offset: Int) {
    libraryDesigns(ambientKey: $ambientKey, creator: $creator, limit: $limit, offset: $offset) {
      total
      items { ${LIBRARY_CARD_FIELDS} }
    }
  }
`

export const GET_LIBRARY_FILTERS = gql`
  query GetLibraryFilters {
    ambients { key name }
    libraryCreators
  }
`

export const GET_LIBRARY_DESIGN = gql`
  query GetLibraryDesign($slug: String!) {
    libraryDesign(slug: $slug) {
      ${LIBRARY_CARD_FIELDS}
      publishedAt
      photos { kind wallIndex url }
      pieces { name count }
      space { layoutKey lengthsCm heightCm wallFinishKeys floorFinishKey }
      items { designKey mount wallIndex xCm yCm floorXCm floorZCm rotationDeg colors { part name } }
    }
  }
`

export const TRACK_LIBRARY_EVENT = gql`
  mutation TrackLibraryEvent($slug: String!, $type: String!, $deviceId: String!) {
    trackLibraryEvent(slug: $slug, type: $type, deviceId: $deviceId)
  }
`

const ADMIN_LIBRARY_FIELDS = `
  id slug title creatorName creatorInstagram source status ambientKey ambientName
  coverKey coverUrl photos { kind wallIndex key url } pieces { name count } views uses createdAt publishedAt
`

export const GET_ADMIN_LIBRARY = gql`
  query AdminLibraryDesigns {
    adminLibraryDesigns { ${ADMIN_LIBRARY_FIELDS} }
  }
`

export const ADMIN_SAVE_LIBRARY_DESIGN = gql`
  mutation AdminSaveLibraryDesign($input: SaveLibraryDesignInput!) {
    adminSaveLibraryDesign(input: $input) { ${ADMIN_LIBRARY_FIELDS} }
  }
`

export const ADMIN_UPDATE_LIBRARY_DESIGN = gql`
  mutation AdminUpdateLibraryDesign($slug: String!, $input: UpdateLibraryDesignInput!) {
    adminUpdateLibraryDesign(slug: $slug, input: $input) { ${ADMIN_LIBRARY_FIELDS} }
  }
`

export const ADMIN_SET_LIBRARY_STATUS = gql`
  mutation AdminSetLibraryStatus($slug: String!, $status: String!) {
    adminSetLibraryStatus(slug: $slug, status: $status) { ${ADMIN_LIBRARY_FIELDS} }
  }
`

export const ADMIN_DELETE_LIBRARY_DESIGN = gql`
  mutation AdminDeleteLibraryDesign($slug: String!) {
    adminDeleteLibraryDesign(slug: $slug)
  }
`
