import { gql } from 'graphql-request';

export const itemWithColumnValues = gql`
  fragment ItemWithColumnValues on Item {
    id
    column_values {
      id
      text
      type
      value
    }
  }
`;

export const getItemsInGroup = gql`
  ${itemWithColumnValues}
  query GetItemsInGroup($boardId: ID!, $groupId: String!) {
    boards(ids: [$boardId]) {
      groups(ids: [$groupId]) {
        items_page {
          items {
            ...ItemWithColumnValues
          }
        }
      }
    }
  }
`;

export const createItem = gql`
  mutation CreateItem($boardId: ID!, $itemName: String!) {
    create_item(board_id: $boardId, item_name: $itemName) {
      id
    }
  }
`;

export const getMe = gql`
  query GetMe {
    me {
      id
    }
  }
`;

// Needed for: add, update, delete — syncs item dropdown values with create_labels_if_missing
export const changeColumnValue = gql`
  mutation ChangeColumnValue(
    $boardId: ID!
    $itemId: ID!
    $columnId: String!
    $value: JSON!
    $createLabelsIfMissing: Boolean
  ) {
    change_column_value(
      board_id: $boardId
      item_id: $itemId
      column_id: $columnId
      value: $value
      create_labels_if_missing: $createLabelsIfMissing
    ) {
      id
    }
  }
`;

// Needed for: fetch — reads the dropdown column settings to get all board-level labels
export const getBoardColumns = gql`
  query GetBoardColumns($boardId: ID!) {
    boards(ids: [$boardId]) {
      columns {
        id
        title
        type
        settings_str
      }
    }
  }
`;
