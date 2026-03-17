import React, { useState, useEffect } from "react";
import mondaySdk from "monday-sdk-js";
import { Dropdown, TextField, Button, Box, Flex, Text } from "@vibe/core";
import "@vibe/core/tokens";
import "./App.css";
import { OrderView, FragranceManagerView } from "./components";

const monday = mondaySdk();

const App = () => {
  const [context, setContext] = useState(null);

  useEffect(() => {
    monday.setApiVersion("2025-10");
    monday.listen("context", (res) => {
      console.log("full context", res.data);
      setContext(res.data);
    });
  }, []);

  if (!context) return null;

  const featureName = context.appFeature?.name;

  if (featureName === "Fragrance Manager") {
    return <FragranceManagerView />;
  } else if (featureName === "Production Orders") {
    return <OrderView />;
  } else {
    return (
      <div className="appShell">
        <Text variant="headingMedium">Feature not found</Text>
      </div>
    );
  }
};

export default App;
