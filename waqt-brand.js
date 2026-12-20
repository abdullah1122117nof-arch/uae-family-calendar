(() => {
  const formerName = /UAE Family Calendar/g;
  const calendarNames = new Set(["UAE Family Calendar", "تقويم العائلة الإماراتية"]);

  function renameNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = node.nodeValue;
      const updated = value && value.replace(formerName, "WAQT");
      if (updated !== value) node.nodeValue = updated;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    ["aria-label", "title", "content"].forEach((attribute) => {
      const value = node.getAttribute(attribute);
      const updated = value && value.replace(formerName, "WAQT");
      if (updated !== value) node.setAttribute(attribute, updated);
    });
  }

  function renameCalendarLabels() {
    const navigationLabel = document.querySelector("#navCalendar .label");
    if (navigationLabel && navigationLabel.textContent !== "WAQT") navigationLabel.textContent = "WAQT";
    ["#pageTitle", "#crumbCurrent"].forEach((selector) => {
      const element = document.querySelector(selector);
      if (element && calendarNames.has(element.textContent.trim())) element.textContent = "WAQT";
    });
  }

  function applyBranding(scope = document) {
    renameNode(scope);
    if (scope.querySelectorAll) scope.querySelectorAll("*").forEach(renameNode);
    document.title = "WAQT";
    renameCalendarLabels();
  }

  applyBranding();
  new MutationObserver((records) => {
    records.forEach((record) => {
      if (record.type === "childList") record.addedNodes.forEach(applyBranding);
      else applyBranding(record.target);
    });
  }).observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["aria-label", "title", "content"],
  });
})();
