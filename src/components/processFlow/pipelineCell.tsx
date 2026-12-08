import React from "react";

export type StepStatus = "pending" | "completed" | "other";

interface PipelineCellProps {
  status: StepStatus;
  rowId: number;
  field: string;
  rowData: Record<string, any>;
  onSegmentClick: (id: number, field: string) => void | Promise<void>;
  liveBiOverrides: Record<number, number>;
}

export const PipelineCell: React.FC<PipelineCellProps> = ({
  status,
  rowId,
  field,
  rowData,
  onSegmentClick,
  liveBiOverrides,
}) => {
  let biCount = 0;

  const getStyleConfig = () => {
    if (field === "booking_instructions") {
      const progressPercentage = (biCount / 3) * 100;

      if (progressPercentage === 0) {
        return {
          gradient: "linear-gradient(to bottom, #3b82f6 0%, #1d4ed8 100%)",
          glow: "0 1px 3px rgba(29, 78, 216, 0.3)",
        };
      }

      if (progressPercentage === 100) {
        return {
          gradient: "linear-gradient(to bottom, #ff7e15 0%, #e65c00 100%)", // Orange when completely done
          glow: "0 1px 3px rgba(230, 92, 0, 0.4)",
        };
      }

      return {
        gradient: `linear-gradient(to right, 
      #ff7e15 0%, #e65c00 ${progressPercentage}%, 
      #3b82f6 ${progressPercentage}%, #1d4ed8 100%
    )`,
        glow: "0 1px 3px rgba(29, 78, 216, 0.3)",
      };
    }

    if (field === "document_entries") {
      const progressPercentage = (docsCount / 6) * 100;

      if (progressPercentage === 0) {
        return {
          gradient: "linear-gradient(to bottom, #3b82f6 0%, #1d4ed8 100%)",
          glow: "0 1px 3px rgba(29, 78, 216, 0.3)",
        };
      }
      if (progressPercentage === 100) {
        return {
          gradient: "linear-gradient(to bottom, #ff7e15 0%, #e65c00 100%)",
          glow: "0 1px 3px rgba(230, 92, 0, 0.4)",
        };
      }
      return {
        gradient: `linear-gradient(to right, 
      #ff7e15 0%, #e65c00 ${progressPercentage}%, 
      #3b82f6 ${progressPercentage}%, #1d4ed8 100%
    )`,
        glow: "0 1px 3px rgba(230, 92, 0, 0.4)",
      };
    }

    switch (status) {
      case "completed":
        return {
          gradient: "linear-gradient(to bottom, #ff7e15 0%, #e65c00 100%)", // Your signature orange
          glow: "0 1px 3px rgba(230, 92, 0, 0.4)",
        };
      case "pending":
        return {
          gradient: "linear-gradient(to bottom, #3b82f6 0%, #1d4ed8 100%)", // High-visibility blue
          glow: "0 1px 3px rgba(29, 78, 216, 0.3)",
        };
      case "other":
        return {
          gradient: "linear-gradient(to bottom, #ef4444 0%, #b91c1c 100%)", // Exception/Error red
          glow: "0 1px 3px rgba(185, 28, 28, 0.3)",
        };
      default:
        return {
          gradient: "linear-gradient(to bottom, #f1f5f9 0%, #cbd5e1 100%)", // Neutral placeholder gray
          glow: "none",
        };
    }
  };

  const isTruthyValue = (val: unknown) =>
    val !== null &&
    val !== undefined &&
    val !== false &&
    val !== "null" &&
    val !== "";

  const processId = rowData.shipment_process_id as number;

  if (Number.isInteger(processId)) {
    const rowOverride = liveBiOverrides[processId];
    biCount =
      typeof rowOverride === "number"
        ? rowOverride
        : [
            rowData.booking_done,
            rowData.booking_confirmation,
            rowData.release_order,
          ].filter(Boolean).length;
  }

  const documentList = [
    {
      name: "debit_note_required",
      label: "Debit note",
      check_field: "debit_note_uploaded",
    },
    {
      name: "credit_note_required",
      label: "Credit note",
      check_field: "credit_note_uploaded",
    },
    {
      name: "master_bl_required",
      label: "Master bl",
      check_field: "master_bl_uploaded",
    },
    {
      name: "house_bl_required",
      label: "House bl",
      check_field: "house_bl_uploaded",
    },
    {
      name: "liner_invoice_required",
      label: "Liner invoice",
      check_field: "liner_invoice_uploaded",
    },
    {
      name: "cpw_invoice_required",
      label: "CPW invoice",
      check_field: "cpw_invoice_uploaded",
    },
  ];

  const docsCount = documentList.filter(
    ({ name, check_field }) =>
      isTruthyValue(rowData.documents?.[name]) &&
      isTruthyValue(rowData.documents?.[check_field]),
  ).length;

  const formatDateString = (rawDateStr: string | undefined | null): string => {
    if (!rawDateStr) return "";

    if (rawDateStr.startsWith("0001-01-01")) {
      return "";
    }

    if (rawDateStr.includes("T")) {
      return rawDateStr.split("T")[0];
    }

    return rawDateStr;
  };

  const styleConfig = getStyleConfig();

  const getDisplayText = () => {
    switch (field) {
      case "client_identification":
        return "";

      case "booking_instructions":
        return rowData.master_bl_ref;

      case "document_entries":
        return formatDateString(rowData.document_date) || "";

      case "tracking":
        return formatDateString(rowData["tracking_date"]) || "";
      case "custom_clearance":
        return formatDateString(rowData["clearance_date"]) || "";
      case "delivery_haulage":
        return formatDateString(rowData["haulage_date"]) || "";
      case "billing_debtors":
        return;

      default:
        return "";
    }
  };

  const displayText = getDisplayText();
  const isLightBackground = status === "pending";

  return (
    <div
      onClick={() => onSegmentClick(rowId, field)}
      style={{
        width: "100%",
        height: "32px",
        cursor: "pointer",
        background: styleConfig.gradient,
        boxShadow: styleConfig.glow,
        position: "relative",
        transition: "all 0.15s ease",
        boxSizing: "border-box",

        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      title={`${field.replace(/_/g, " ")}: ${status}`}
    >
      {status !== "pending" && (
        <div
          style={{
            position: "absolute",
            top: "1px",
            left: "2px",
            right: "2px",
            height: "40%",
            background:
              "linear-gradient(to bottom, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.05) 100%)",
            borderRadius: "2px",
            pointerEvents: "none",
          }}
        />
      )}

      {displayText && (
        <span
          style={{
            fontSize: "11px",
            fontWeight: "700",
            color: isLightBackground ? "#475569" : "#ffffff",
            textShadow: isLightBackground
              ? "none"
              : "0 1px 2px rgba(0,0,0,0.5)",
            pointerEvents: "none",
            zIndex: 2,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            padding: "0 4px",
          }}
        >
          {displayText}
        </span>
      )}
    </div>
  );
};
