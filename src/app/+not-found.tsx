import { Redirect } from "expo-router";
import React from "react";

// Any old or unknown address (like the former /consent page) goes back to the start.
export default function NotFound() {
  return <Redirect href="/" />;
}
