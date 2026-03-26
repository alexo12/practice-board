export const GET_BOARD_ITEMS = `
  query GetBoardItems($boardId: ID!) {
    boards(ids: [$boardId]) {
      items_page {
        items {
          id
        }
      }
    }
  }
`;

export const DROPDOWN_QUERY = `
  query GetDropdownColumn($boardId: ID!, $columnId: String!) {
    boards(ids: [$boardId]) {
      columns(ids: [$columnId]) {
        id
        title
        type
        settings_str
      }
    }
  }
`;

export const SYNC_DROPDOWN = `
  mutation ChangeColumnValue($boardId: ID!, $itemId: ID!, $value: JSON!) {
    change_column_value(
      board_id: $boardId
      item_id: $itemId
      column_id: "dropdown"
      value: $value
      create_labels_if_missing: true
    ) {
      id
    }
  }
`;

export const CREATE_ORDER = `
  mutation CreateOrder($boardId: ID!, $itemName: String!, $columnValues: JSON!) {
    create_item(
      board_id: $boardId,
      item_name: $itemName,
      column_values: $columnValues
    ) {
      id
    }
  }
`;

export const CREATE_ITEM = `
  mutation CreateItem($boardId: ID!, $itemName: String!, $groupId: String) {
    create_item(board_id: $boardId, item_name: $itemName, group_id: $groupId) {
      id
    }
  }
`;

export const UPDATE_ITEM_STATUS = `
  mutation UpdateItemStatus($boardId: ID!, $itemId: ID!, $value: JSON!) {
    change_column_value(board_id: $boardId, item_id: $itemId, column_id: "status", value: $value) {
      id
    }
  }
`;
