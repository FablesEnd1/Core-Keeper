// The filter of a robot arm or an item collector: it only handles the one thing you picked [decompiled: RobotArm, ItemCollector (IFilteringBuilding),
// FiltersUI, FilteringSlotUI, InventoryUtility.AddFilter, ItemMatchesObjectFilter; data: Main Manager > FilteringUI. The farm arm has none]
import { say } from "./hover";

// the window's middle and size, its title above it, the slot and the two buttons (pick a thing, clear it)
export const FILTER = { x: -0.03125, y: 1.8125, w: 3.3, h: 3.25, titleDy: 1.817, titleW: 3, titleH: 0.75, slotDy: 0.5625, buttonDx: 0.6875, buttonDy: -0.75, button: 1.125, boltDx: 1.1125, boltDy: 1.0575 };
/** By "x,y" of the machine: the item it handles; not in here, it takes everything. */
export const filters = new Map<string, string>();
export const passes = (at: string, id: string) => { const f = filters.get(at); return f === undefined || f === id; };
export const filterTip = (part: number, at: string) =>
  part === 1 ? `${say("ToggleFiltering", "Toggle filter picker")}\n${say("ToggleFilteringDesc", "Only items that match the filter will be handled.")}`
  : part === 2 ? say("ClearFilteringTitle", "Clear filter")
  : filters.has(at) ? `${say("WhitelistObjectFiltering", "Filtering enabled")}\n${say("WhitelistObjectFilteringDesc", "Only handles items matching the filter.")}`
  : `${say("NoFilter", "Filtering disabled")}\n${say("NoFilterDesc", "All items will be handled.")}`;
