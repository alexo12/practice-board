import React, { useState, useEffect, useCallback } from "react";
import mondaySdk from "monday-sdk-js";
import {
  TextField,
  Button,
  Box,
  Flex,
  Text,
  IconButton,
  Loader,
} from "@vibe/core";
import { Edit, Delete, Add, Check, Close } from "@vibe/icons";
import "@vibe/core/tokens";
import "../App.css";

const monday = mondaySdk();
const SERVER_URL = "https://live1-service-34229516-e33a4ce9.us.monday.app";

const GET_BOARD_ITEMS = `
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

const SYNC_DROPDOWN = `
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

const CREATE_ITEM = `
  mutation CreateItem($boardId: ID!, $itemName: String!) {
    create_item(board_id: $boardId, item_name: $itemName) {
      id
    }
  }
`;

const UPDATE_ITEM_STATUS = `
  mutation UpdateItemStatus($boardId: ID!, $itemId: ID!, $value: JSON!) {
    change_column_value(board_id: $boardId, item_id: $itemId, column_id: "status", value: $value) {
      id
    }
  }
`;

const apiFetch = async (method, path, body) => {
  const token = (await monday.get("sessionToken")).data;
  console.log(
    `[apiFetch] ${method} ${SERVER_URL}${path}`,
    body ? { body } : "",
  );

  const res = await fetch(`${SERVER_URL}${path}`, {
    method,
    headers: { Authorization: token, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  // Handle 401 - redirect to OAuth with current URL as backToUrl
  if (res.status === 401) {
    console.log("[apiFetch] 401 - Redirecting to OAuth...");
    const currentUrl = encodeURIComponent(window.location.href);
    window.location.href = `${SERVER_URL}/auth?sessionToken=${token}&backToUrl=${currentUrl}`;
    return { needsAuth: true };
  }

  const data = res.status === 204 ? null : await res.json();

  if (res.ok) {
    console.log(`[apiFetch] ✓ ${method} ${path} - Status: ${res.status}`, data);
  } else {
    console.error(
      `[apiFetch] ✗ ${method} ${path} - Status: ${res.status}`,
      data,
    );
  }

  return data;
};

const FragranceManagerView = () => {
  const [context, setContext] = useState();
  const [fragrances, setFragrances] = useState([]);
  const [itemId, setItemId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = (await monday.get("sessionToken")).data;
        const res = await fetch(`${SERVER_URL}/auth/check`, {
          headers: { Authorization: token },
        });
        const data = await res.json();

        if (!data.authenticated) {
          console.log(
            "[FragranceManager] Not authenticated, redirecting to OAuth...",
          );
          const currentUrl = encodeURIComponent(window.location.href);
          window.location.href = `${SERVER_URL}/auth?sessionToken=${token}&backToUrl=${currentUrl}`;
          return;
        }

        setIsAuthenticated(true);
      } catch (err) {
        console.error("[FragranceManager] Auth check failed:", err);
      } finally {
        setAuthChecking(false);
      }
    };

    checkAuth();
  }, []);

  useEffect(() => {
    monday.setApiVersion("2025-10");
    monday.listen("context", (res) => {
      setContext(res.data);
    });
  }, []);

  const syncFragrancesToBoard = useCallback(
    async (boardId, itemId, fragranceList) => {
      if (!boardId || !itemId || !fragranceList?.length) return;

      try {
        const labels = fragranceList.map((f) => f.name);
        await monday.api(SYNC_DROPDOWN, {
          variables: {
            boardId,
            itemId,
            value: JSON.stringify({ labels }),
          },
        });
      } catch (err) {
        console.error("[FragranceManager] sync error:", err);
      }
    },
    [],
  );

  const showError = (message) => {
    monday.execute("notice", { message, type: "error" });
  };

  const showSuccess = (message) => {
    monday.execute("notice", { message, type: "success" });
  };

  useEffect(() => {
    if (!context?.boardId || !isAuthenticated) return;

    (async () => {
      setLoading(true);
      try {
        // Get first item ID
        const itemRes = await monday.api(GET_BOARD_ITEMS, {
          variables: { boardId: context.boardId },
        });
        const firstItemId =
          itemRes?.data?.boards?.[0]?.items_page?.items?.[0]?.id;
        setItemId(firstItemId);

        // Load fragrances from storage
        let stored = await apiFetch("GET", `/fragrances/${context.boardId}`);

        // If auth redirect triggered, stop processing
        if (stored?.needsAuth) {
          return;
        }

        // If storage is empty, seed from board's dropdown column
        if (!stored || stored.length === 0) {
          const dropdownQuery = `
            query GetDropdownColumn($boardId: ID!, $columnId: String!) {
              boards(ids: [$boardId]) {
                columns(ids: [$columnId]) {
                  settings_str
                }
              }
            }
          `;
          const dropdownRes = await monday.api(dropdownQuery, {
            variables: { boardId: context.boardId, columnId: "dropdown" },
          });
          const settings = JSON.parse(
            dropdownRes?.data?.boards?.[0]?.columns?.[0]?.settings_str || "{}",
          );
          const labels = (settings.labels || []).map((opt) => opt.name);

          // Seed storage with existing board labels using bulk endpoint
          if (labels.length > 0) {
            stored = await apiFetch("POST", "/fragrances/bulk", {
              boardId: context.boardId,
              names: labels,
            });
          }
        }

        setFragrances(stored || []);
      } catch (err) {
        console.error("[FragranceManager] load error:", err);
        showError("Failed to load fragrances.");
      } finally {
        setLoading(false);
      }
    })();
  }, [context?.boardId, isAuthenticated]);

  const handleAdd = async () => {
    const trimmed = newName.trim();
    if (!trimmed || !context?.boardId) return;

    setActionLoading(true);
    try {
      const result = await apiFetch("POST", "/fragrances", {
        boardId: context.boardId,
        name: trimmed,
      });

      if (!result || result.message || result.error) {
        showError(result?.message || "Fragrance already exists.");
        return;
      }

      const updatedList = [...fragrances, result];
      setFragrances(updatedList);
      setNewName("");
      await syncFragrancesToBoard(context.boardId, itemId, updatedList);

      // Create new board item in "Done" section
      const itemName = `New Fragrance: ${result.name}`;
      const createRes = await monday.api(CREATE_ITEM, {
        variables: { boardId: context.boardId, itemName },
      });
      const newItemId = createRes?.data?.create_item?.id;

      if (newItemId) {
        // Set status to "Done"
        await monday.api(UPDATE_ITEM_STATUS, {
          variables: {
            boardId: context.boardId,
            itemId: newItemId,
            value: JSON.stringify({ label: "Done" }),
          },
        });
      }

      showSuccess(`"${trimmed}" added!`);
    } catch (err) {
      console.error("[FragranceManager] add error:", err);
      showError("Failed to add fragrance.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdate = async (fragranceId) => {
    const trimmed = editingName.trim();
    if (!trimmed || !context?.boardId) return;

    setActionLoading(true);
    try {
      const result = await apiFetch("PUT", `/fragrances/${fragranceId}`, {
        boardId: context.boardId,
        name: trimmed,
      });

      if (!result || result.message || result.error) {
        showError(
          result?.message ||
            "Cannot update. Fragrance label may already be in use or doesn't exist. Create a new fragrance instead.",
        );
        return;
      }

      const updatedList = fragrances.map((f) =>
        f.id === fragranceId ? result : f,
      );
      setFragrances(updatedList);
      setEditingId(null);
      setEditingName("");
      await syncFragrancesToBoard(context.boardId, itemId, updatedList);
      showSuccess(`Updated to "${trimmed}"!`);
    } catch (err) {
      console.error("[FragranceManager] update error:", err);
      showError("Failed to update fragrance.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (fragranceId, fragranceName) => {
    if (!context?.boardId) return;

    setActionLoading(true);
    try {
      await apiFetch(
        "DELETE",
        `/fragrances/${fragranceId}?boardId=${context.boardId}`,
      );
      const updatedList = fragrances.filter((f) => f.id !== fragranceId);
      setFragrances(updatedList);
      await syncFragrancesToBoard(context.boardId, itemId, updatedList);
      showSuccess(`"${fragranceName}" removed!`);
    } catch (err) {
      console.error("[FragranceManager] delete error:", err);
      showError("Failed to delete fragrance.");
    } finally {
      setActionLoading(false);
    }
  };

  const startEditing = (fragrance) => {
    setEditingId(fragrance.id);
    setEditingName(fragrance.name);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingName("");
  };

  // ─── Render ───

  // Show loader while checking auth or waiting for context
  if (authChecking || !context) {
    return (
      <Box className="appShell">
        <Flex
          justify={Flex.justify.CENTER}
          style={{ width: "100%", padding: "40px" }}
        >
          <Loader size={Loader.sizes.MEDIUM} />
        </Flex>
      </Box>
    );
  }

  return (
    <Box className="appShell">
      <Flex
        direction={Flex.directions.COLUMN}
        gap={Flex.gaps.MEDIUM}
        align={Flex.align.START}
        style={{ width: "100%", maxWidth: 480 }}
      >
        <Text type={Text.types.HEADING}>Fragrance Manager</Text>

        {loading ? (
          <Flex justify={Flex.justify.CENTER} style={{ width: "100%" }}>
            <Loader size={Loader.sizes.MEDIUM} />
          </Flex>
        ) : (
          <>
            {/* Fragrance list */}
            <Flex
              direction={Flex.directions.COLUMN}
              gap={Flex.gaps.SMALL}
              style={{ width: "100%" }}
            >
              {fragrances.map((fragrance) => (
                <Flex
                  key={fragrance.id}
                  align={Flex.align.CENTER}
                  gap={Flex.gaps.SMALL}
                  style={{ width: "100%" }}
                >
                  {editingId === fragrance.id ? (
                    <>
                      <Box style={{ flex: 1 }}>
                        <TextField
                          value={editingName}
                          onChange={(val) => setEditingName(val)}
                          size={TextField.sizes.SMALL}
                          autoFocus
                        />
                      </Box>
                      <IconButton
                        icon={Check}
                        size={IconButton.sizes.SMALL}
                        onClick={() => handleUpdate(fragrance.id)}
                        disabled={actionLoading}
                        ariaLabel="Save"
                      />
                      <IconButton
                        icon={Close}
                        size={IconButton.sizes.SMALL}
                        kind={IconButton.kinds.TERTIARY}
                        onClick={cancelEditing}
                        ariaLabel="Cancel"
                      />
                    </>
                  ) : (
                    <>
                      <Text type={Text.types.TEXT1} style={{ flex: 1 }}>
                        {fragrance.name}
                      </Text>
                      <IconButton
                        icon={Edit}
                        size={IconButton.sizes.SMALL}
                        kind={IconButton.kinds.TERTIARY}
                        onClick={() => startEditing(fragrance)}
                        ariaLabel="Edit"
                      />
                      <IconButton
                        icon={Delete}
                        size={IconButton.sizes.SMALL}
                        kind={IconButton.kinds.TERTIARY}
                        onClick={() =>
                          handleDelete(fragrance.id, fragrance.name)
                        }
                        disabled={actionLoading}
                        ariaLabel="Delete"
                      />
                    </>
                  )}
                </Flex>
              ))}

              {fragrances.length === 0 && (
                <Text
                  type={Text.types.TEXT2}
                  style={{ color: "var(--secondary-text-color)" }}
                >
                  No fragrances yet. Add one below.
                </Text>
              )}
            </Flex>

            {/* Disclaimer about board limitations */}
            {fragrances.length > 0 && (
              <Box
                style={{
                  width: "100%",
                  padding: "10px",
                  backgroundColor: "#e8f4f8",
                  borderLeft: "3px solid #0066cc",
                  borderRadius: "4px",
                }}
              >
                <Text
                  type={Text.types.TEXT3}
                  style={{ color: "#0066cc", fontSize: "12px" }}
                >
                  💡 <strong>Note:</strong> Labels already in use on the board
                  cannot be edited or removed. Create a new fragrance instead,
                  or manually remove from the board if needed.
                </Text>
              </Box>
            )}

            {/* Add fragrance row */}
            <Flex
              align={Flex.align.CENTER}
              gap={Flex.gaps.SMALL}
              style={{ width: "100%" }}
            >
              <Box style={{ flex: 1 }}>
                <TextField
                  placeholder="New fragrance name"
                  value={newName}
                  onChange={(val) => setNewName(val)}
                  size={TextField.sizes.SMALL}
                />
              </Box>
              <Button
                onClick={handleAdd}
                size={Button.sizes.SMALL}
                disabled={!newName.trim() || actionLoading}
                leftIcon={Add}
              >
                Add Fragrance
              </Button>
            </Flex>
          </>
        )}
      </Flex>
    </Box>
  );
};

export default FragranceManagerView;
