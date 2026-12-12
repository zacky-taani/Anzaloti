import type { PopupEvent } from "leaflet";
import { Minus, Plus, X, type LucideIcon } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";

function setControlIcon(control: Element | null | undefined, Icon: LucideIcon) {
  if (control) {
    control.innerHTML = renderToStaticMarkup(
      <Icon size={16} aria-hidden="true" className="inline-block align-middle" />,
    );
  }
}

export function setLeafletZoomIcons(container: HTMLElement) {
  setControlIcon(container.querySelector(".leaflet-control-zoom-in"), Plus);
  setControlIcon(container.querySelector(".leaflet-control-zoom-out"), Minus);
}

export function setLeafletPopupCloseIcon({ popup }: PopupEvent) {
  setControlIcon(
    popup.getElement()?.querySelector(".leaflet-popup-close-button"),
    X,
  );
}
