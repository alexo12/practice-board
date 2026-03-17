import React, { useState, useEffect, useRef } from "react";
import mondaySdk from "monday-sdk-js";
import { Dropdown, TextField, Button, Box, Flex, Text } from "@vibe/core";
import "@vibe/core/tokens";
import "../App.css";

const monday = mondaySdk();

const OrderView = () => {
  const [context, setContext] = useState();
  const [loading, setLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Form State
  const [quantity, setQuantity] = useState(0);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [selectedFragrances, setSelectedFragrances] = useState([]);
  const [dropDownOptions, setDropDownOptions] = useState([]);
  const dropdownRef = useRef(null);

  useEffect(() => {
    monday.setApiVersion("2025-10");
    monday.listen("context", (res) => {
      setContext(res.data);
      console.log("board id:", res.data.boardId);
    });
  }, []);

  // Auto-close dropdown after 3 fragrances selected
  useEffect(() => {
    if (selectedFragrances.length === 3) {
      setIsDropdownOpen(false);
    }
  }, [selectedFragrances.length]);

  useEffect(() => {
    if (!context?.boardId) return;

    const loadFragranceOptions = async () => {
      const query = `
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

      const variables = {
        boardId: String(context.boardId),
        columnId: "dropdown",
      };

      try {
        const response = await monday.api(query, { variables });
        const column = response.data.boards?.[0]?.columns?.[0];

        if (!column) {
          console.error("Dropdown column not found");
          return;
        }

        const settings = JSON.parse(column.settings_str || "{}");
        console.log("dropdown column settings", settings);

        const dropdownOptions = (settings.labels || []).map((option) => ({
          value: String(option.id),
          label: option.name,
        }));

        console.log("dropdown options", dropdownOptions);
        setDropDownOptions(dropdownOptions);
      } catch (error) {
        console.error("Failed to load dropdown options", error);
      }
    };

    loadFragranceOptions();
  }, [context?.boardId]);

  const handleSubmit = async () => {
    if (selectedFragrances.length !== 3) {
      monday.execute("notice", {
        message: "Each box must include exactly 3 different fragrances.",
        type: "error",
      });
      return;
    }

    setLoading(true);

    console.log("order triggered, sending request to monday.com graphQl", {
      boardId: context.boardId,
      firstName,
      lastName,
      quantity,
      selectedFragrances,
    });

    const columnValues = {
      status: { label: "New Order" },
      numbers: Number(quantity),
      dropdown: { labels: selectedFragrances.map((f) => f.label) },
      date_1: { date: new Date().toISOString().split("T")[0] },
      text: firstName,
      text6: lastName,
    };

    const query = `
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

    const variables = {
      boardId: String(context.boardId),
      itemName: `Candle GiftBox Order: ${firstName} ${lastName}`,
      columnValues: JSON.stringify(columnValues),
    };

    try {
      console.log("graphql query", query);
      console.log("graphql variables", variables);
      await monday.api(query, { variables });
      monday.execute("notice", { message: "Order Created!", type: "success" });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="appShell">
      <Flex
        direction={Flex.directions.COLUMN}
        gap={Flex.gaps.MEDIUM}
        align={Flex.align.START}
      >
        <Text type={Text.types.HEADING}>Order Maker</Text>

        <Flex gap={Flex.gaps.SMALL} style={{ width: "100%" }}>
          <Box style={{ flex: 1 }}>
            <TextField
              title="First Name"
              placeholder="First Name"
              value={firstName}
              onChange={(value) => setFirstName(value)}
            />
          </Box>

          <Box style={{ flex: 1 }}>
            <TextField
              title="Last Name"
              placeholder="Last Name"
              value={lastName}
              onChange={(value) => setLastName(value)}
            />
          </Box>

          <Box style={{ flex: 1 }}>
            <TextField
              title="Quantity"
              type="number"
              value={quantity}
              onChange={(value) => setQuantity(value)}
            />
          </Box>
        </Flex>

        <Box style={{ width: "100%" }}>
          <Dropdown
            ref={dropdownRef}
            placeholder="Select 3 different fragrances"
            options={dropDownOptions}
            multi
            multiline
            searchable
            openMenuOnClick
            openMenuOnFocus
            isOpen={isDropdownOpen}
            onMenuOpen={() => setIsDropdownOpen(true)}
            onMenuClose={() => setIsDropdownOpen(false)}
            closeMenuOnSelect={false}
            insideOverflowContainer
            noOptionsMessage={() => "No matching fragrances"}
            value={selectedFragrances}
            onChange={(value) => {
              const nextValue = Array.isArray(value) ? value : [];
              if (nextValue.length <= 3) {
                setSelectedFragrances(nextValue);
              }
            }}
          />
        </Box>

        <Button
          onClick={handleSubmit}
          loading={loading}
          disabled={
            !firstName.trim() ||
            !lastName.trim() ||
            !quantity ||
            selectedFragrances.length !== 3
          }
        >
          Start Order
        </Button>
      </Flex>
    </Box>
  );
};

export default OrderView;
