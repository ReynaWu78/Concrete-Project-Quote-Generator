import React, { useState } from "react";

interface TextBoxUserInputs {
    explanation: string;
    placeholder?: string;
    onChange?: (value: string) => void
    onEnter?: (value: string) => void
}

const TextBoxUserInput:  React.FC<TextBoxUserInputs> = ({
    explanation,
    placeholder = "Enter text",
    onChange,
    onEnter,
}) => {
    const [value, setValue] = useState("");
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setValue(e.target.value);
        onChange?.(e.target.value);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            onEnter?.(value);
        }
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", marginBottom: "1rem"}}>
            <label style={{ marginBottom: "0.5rem", fontWeight: "bold"}}>{explanation}</label>
            <input
                type="text"
                value={value}
                placeholder={placeholder}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                style={{
                    padding:"0.5rem",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    fontSize: "1rem",
                }}
            />
        </div>
    );
};

export default TextBoxUserInput;