/**
 * AG Grid module registration.
 * Must be imported before any AG Grid components are used.
 */
import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";

// Register all community modules
ModuleRegistry.registerModules([AllCommunityModule]);
