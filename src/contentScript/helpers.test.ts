import { hasActiveButton, isErrorRow, extractNifFromRow } from "./helpers";

describe("hasActiveButton", () => {
  it("returns true when active button exists", () => {
    const el = document.createElement("div");
    const sectorDiv = document.createElement("div");
    sectorDiv.className = "selecaoSector";
    const btn = document.createElement("button");
    btn.className = "active";
    sectorDiv.append(btn);
    el.append(sectorDiv);

    expect(hasActiveButton(el)).toBe(true);
  });

  it("returns false when no active button", () => {
    const el = document.createElement("div");
    const sectorDiv = document.createElement("div");
    sectorDiv.className = "selecaoSector";
    const btn = document.createElement("button");
    sectorDiv.append(btn);
    el.append(sectorDiv);

    expect(hasActiveButton(el)).toBe(false);
  });

  it("returns false when selector container is missing", () => {
    const el = document.createElement("div");
    expect(hasActiveButton(el)).toBe(false);
  });
});

describe("isErrorRow", () => {
  it("returns true when td with colspan exists", () => {
    const row = document.createElement("tr");
    const td = document.createElement("td");
    td.setAttribute("colspan", "6");
    row.append(td);
    expect(isErrorRow(row)).toBe(true);
  });

  it("returns false for normal row", () => {
    const row = document.createElement("tr");
    const td = document.createElement("td");
    row.append(td);
    expect(isErrorRow(row)).toBe(false);
  });
});

describe("extractNifFromRow", () => {
  it("extracts NIF and company name from row text", () => {
    const row = document.createElement("tr");
    const td = document.createElement("td");
    td.textContent = "503933813 - INFRAESTRUTURAS DE PORTUGAL, S.A.";
    row.append(td);

    const result = extractNifFromRow(row);
    expect(result).toEqual({
      nif: "503933813",
      companyName: "INFRAESTRUTURAS DE PORTUGAL, S.A.",
    });
  });

  it("returns null when no dash separator", () => {
    const row = document.createElement("tr");
    const td = document.createElement("td");
    td.textContent = "No dash here";
    row.append(td);

    expect(extractNifFromRow(row)).toBeNull();
  });

  it("returns null when NIF is not numeric", () => {
    const row = document.createElement("tr");
    const td = document.createElement("td");
    td.textContent = "ABC - Some Company";
    row.append(td);

    expect(extractNifFromRow(row)).toBeNull();
  });

  it("returns null when row has no text content", () => {
    const row = document.createElement("tr");
    expect(extractNifFromRow(row)).toBeNull();
  });
});
