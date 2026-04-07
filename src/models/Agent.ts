import mongoose, { Schema, model, models } from "mongoose";

const AgentSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    systemPrompt: {
      type: String,
      required: true,
    },
    modelPreference: {
      type: String,
      default: "gpt-4o-mini",
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    creatorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

const Agent = models.Agent || model("Agent", AgentSchema);

export default Agent;