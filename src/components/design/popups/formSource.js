"use client";
import { createContext } from "react";

/** Name of the popup a form block is rendered in (empty on a normal page), so Admin → Messages can say where a message came from. */
export const FormSourceCtx = createContext("");
