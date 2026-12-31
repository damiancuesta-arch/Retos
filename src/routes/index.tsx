import { createFileRoute } from "@tanstack/react-router";
import { TodApp } from "@/components/tod-app";

export const Route = createFileRoute("/")({ component: TodApp });
