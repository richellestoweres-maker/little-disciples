import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { checkPin, hasPin, isUnlocked, setPin as savePin } from "../state/parentPin";
import { colors } from "../theme";
import { BigButton, Field, H1, P, Screen } from "./ui";

export function PinGate({ children, onCancel }: { children: React.ReactNode; onCancel: () => void }) {
  const [state, setState] = useState<"checking" | "create" | "locked" | "open">("checking");
  const [pin, setPin] = useState("");
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    hasPin().then((has) => setState(!has ? "create" : isUnlocked() ? "open" : "locked"));
  }, []);

  if (state === "open") return <>{children}</>;
  if (state === "checking") return <Screen><View /></Screen>;

  if (state === "create") {
    return (
      <Screen>
        <View style={{ flex: 1, justifyContent: "center" }}>
          <H1>Create a parent PIN</H1>
          <P style={{ marginBottom: 16 }}>Keeps this area for grown ups.</P>
          <Field
            label="4 digit PIN"
            value={pin}
            onChangeText={async (t) => {
              const v = t.replace(/\D/g, "").slice(0, 4);
              setPin(v);
              if (v.length === 4) {
                await savePin(v);
                setState("open");
              }
            }}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
            autoFocus
          />
          <BigButton label="Back" small color={colors.beige} textColor={colors.ink} onPress={onCancel} />
        </View>
      </Screen>
    );
  }

  const tryPin = async (value: string) => {
    setPin(value);
    setWrong(false);
    if (value.length === 4) {
      if (await checkPin(value)) setState("open");
      else {
        setWrong(true);
        setPin("");
      }
    }
  };

  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: "center" }}>
        <H1>Grown ups only</H1>
        <P style={{ marginBottom: 16 }}>Enter your parent PIN.</P>
        <Field label="PIN" value={pin} onChangeText={(t) => tryPin(t.replace(/\D/g, "").slice(0, 4))} keyboardType="number-pad" secureTextEntry maxLength={4} autoFocus />
        {wrong ? <P color={colors.danger}>That PIN did not match.</P> : null}
        <BigButton label="Back" small color={colors.beige} textColor={colors.ink} onPress={onCancel} />
      </View>
    </Screen>
  );
}
