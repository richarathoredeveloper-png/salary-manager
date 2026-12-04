import { request } from "./client";

export const getMeta = () => request("/meta");