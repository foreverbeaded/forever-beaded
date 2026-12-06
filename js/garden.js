(() => {
  const colourNames = {
    amber: "#d9822b",
    black: "#111111",
    blue: "#3478d4",
    bronze: "#9b6a2f",
    brown: "#6b3e26",
    cream: "#f2dfbd",
    gold: "#c99a46",
    green: "#3f8b4b",
    grey: "#8f8f8f",
    gray: "#8f8f8f",
    lavender: "#b77bc0",
    lime: "#9bd34f",
    navy: "#172f5f",
    orange: "#e8791f",
    pearl: "#fff5df",
    peach: "#f4a98b",
    pink: "#d878a4",
    plum: "#5b234f",
    purple: "#8a3f83",
    red: "#c63f35",
    silver: "#c9c8c1",
    teal: "#2b9a91",
    turquoise: "#2bbfc0",
    white: "#fff5df",
    yellow: "#f1c85b",
    burgundy: "#7f1d3a",
    coral: "#ef6f61"
  };

  const saveCategoryJump = (event) => {
    const link = event.target.closest("[data-jump-category]");
    if (!link) return;

    const category = link.getAttribute("data-jump-category");
    if (category) {
      sessionStorage.setItem("foreverBeadedCategory", category);
    }
  };

  const setupExclusiveProductLinks = () => {
    document.querySelectorAll("[data-exclusive-product='ice-cream-keychain']").forEach((element) => {
      element.addEventListener("click", (event) => {
        if (event.target.closest("a")) return;
        window.location.href = "ice-cream.html";
      });
      element.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        if (event.target.closest("a")) return;
        event.preventDefault();
        window.location.href = "ice-cream.html";
      });
    });
  };

  const setupBackToTop = () => {
    let button = document.getElementById("backToTop");
    if (!button) {
      button = document.createElement("button");
      button.id = "backToTop";
      button.className = "back-to-top";
      button.type = "button";
      document.documentElement.append(button);
    } else if (document.body.classList.contains("storybook-home") || document.body.classList.contains("storybook-page")) {
      document.documentElement.append(button);
    }

    button.textContent = "\u2191 Back to Top";
    button.setAttribute("aria-label", "Back to top");
    Object.assign(button.style, {
      position: "fixed",
      zIndex: "9000",
      display: "inline-grid",
      placeItems: "center",
      minHeight: "44px",
      padding: window.innerWidth < 640 ? "0 13px" : "0 18px",
      border: "1px solid rgba(212, 175, 55, .72)",
      borderRadius: "999px",
      background: "rgba(48, 25, 55, .94)",
      color: "#f8ead0",
      font: "800 .88rem/1 Inter, system-ui, sans-serif",
      letterSpacing: "0",
      fontWeight: "800",
      boxShadow: "0 14px 34px rgba(20, 10, 24, .32)",
      cursor: "pointer",
      right: window.innerWidth < 640 ? "14px" : "20px",
      bottom: window.innerWidth < 640 ? "14px" : "20px"
    });

    const syncPosition = () => {
      button.style.right = window.innerWidth < 640 ? "14px" : "20px";
      button.style.bottom = window.innerWidth < 640 ? "14px" : "20px";
      button.style.padding = window.innerWidth < 640 ? "0 13px" : "0 18px";
    };

    const syncVisibility = () => {
      const visible = window.scrollY > 500;
      button.classList.toggle("show", visible);
      button.style.opacity = visible ? "1" : "0";
      button.style.visibility = visible ? "visible" : "hidden";
      button.style.pointerEvents = visible ? "auto" : "none";
      button.style.transform = visible ? "translateY(0)" : "translateY(12px)";
    };

    button.addEventListener("click", () => {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      window.scrollTo({ top: 0, behavior });
    });
    window.addEventListener("scroll", syncVisibility, { passive: true });
    window.addEventListener("resize", syncPosition, { passive: true });
    syncPosition();
    syncVisibility();
  };

  const normalizeColour = (value, fallbackIndex) => {
    const clean = String(value || "").trim().toLowerCase();
    if (!clean) return ["#8a3f83", "#fff5df", "#c99a46", "#8f8f8f"][fallbackIndex % 4];
    if (/^#[0-9a-f]{3,8}$/i.test(clean)) return clean;
    return colourNames[clean] || "#8f8f8f";
  };

  const parseColours = (value, fallbackColours = ["purple", "cream", "gold"]) => {
    const source = String(value || "").trim() ? value : fallbackColours.join(", ");
    const colours = String(source || "")
      .split(",")
      .filter((part) => !isNoColour(part))
      .map((part, index) => normalizeColour(part, index))
      .filter(Boolean);

    return colours.length ? colours : fallbackColours.map(normalizeColour);
  };

  const titleCase = (value) => String(value || "")
    .split(/\s+/)
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

  const normalizeProductRecord = (product) => {
    const imageUrl = product?.imageUrl || product?.referenceImageUrl || product?.previewImageUrl || "";
    const basePrice = Number(product?.basePrice ?? product?.basePriceCents ?? 0);
    return {
      ...product,
      id: product?.id,
      slug: String(product?.slug || "").trim(),
      name: String(product?.name || "").trim(),
      imageUrl,
      referenceImageUrl: product?.referenceImageUrl || imageUrl,
      previewImageUrl: product?.previewImageUrl || imageUrl,
      previewPattern: Array.isArray(product?.previewPattern) ? product.previewPattern : null,
      defaultColours: Array.isArray(product?.defaultColours) ? product.defaultColours : ["purple", "cream", "gold"],
      basePrice,
      basePriceCents: Number(product?.basePriceCents ?? basePrice),
      active: product?.active !== false,
      disabledReason: String(product?.disabledReason || "").trim(),
      photoFocusClass: String(product?.photoFocusClass || "").trim()
    };
  };

  let productCatalogue = (window.FOREVER_BEADED_PRODUCTS || [])
    .map(normalizeProductRecord)
    .filter(product => product && product.slug)
    .sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));

  productCatalogue = Array.from(new Map(productCatalogue.map(product => [product.slug, product])).values());

  const isSelectableProduct = (product) => product?.active !== false && Number(product?.basePriceCents || product?.basePrice || 0) > 0;

  let fallbackProduct = productCatalogue.find(product => product.slug === "butterfly" && isSelectableProduct(product))
    || productCatalogue.find(isSelectableProduct)
    || productCatalogue[0]
    || null;

  let showcaseImageRequest = 0;
  let customReferenceImageDataUrl = "";
  let customReferenceImageName = "";
  let customReferenceImageBlob = null;

  const isNoColour = (value) => /^no colou?r$/i.test(String(value || "").trim());

  const clearCustomReferenceImage = () => {
    if (customReferenceImageDataUrl?.startsWith("blob:")) URL.revokeObjectURL(customReferenceImageDataUrl);
    customReferenceImageDataUrl = "";
    customReferenceImageName = "";
    customReferenceImageBlob = null;
    const input = document.getElementById("homeCustomReferenceImage");
    const preview = document.getElementById("homeCustomReferencePreview");
    const previewImage = document.getElementById("homeCustomReferencePreviewImage");
    const status = document.getElementById("homeCustomReferenceStatus");
    if (input) input.value = "";
    if (preview) preview.hidden = true;
    if (previewImage) previewImage.removeAttribute("src");
    if (status) status.textContent = "";
  };

  const processCustomReferenceImage = async (file) => {
    const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (!allowedTypes.has(file.type)) {
      throw new Error("Please choose a JPEG, PNG or WebP photo. If your iPhone photo is HEIC, export or share it as JPEG first.");
    }
    if (file.size > 12 * 1024 * 1024) throw new Error("That photo is too large. Please choose a photo smaller than 12 MB.");

    let source;
    let sourceUrl = "";
    try {
      if (typeof createImageBitmap === "function") {
        source = await createImageBitmap(file, { imageOrientation: "from-image" });
      } else {
        sourceUrl = URL.createObjectURL(file);
        source = await new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => reject(new Error("That photo could not be read. Please choose another image."));
          image.src = sourceUrl;
        });
      }
      const width = source.width || source.naturalWidth;
      const height = source.height || source.naturalHeight;
      if (!width || !height || width * height > 25000000) throw new Error("That photo is too large to process safely. Please choose a smaller image.");
      const scale = Math.min(1, 1600 / Math.max(width, height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw new Error("This browser could not prepare the photo. Please try another browser or image.");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", .84));
      if (!blob || blob.size > 3 * 1024 * 1024) throw new Error("That photo could not be compressed enough. Please choose a smaller image.");
      return blob;
    } finally {
      if (typeof source?.close === "function") source.close();
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    }
  };

  const updateShowcaseProductImage = (product) => {
    const image = document.getElementById("homeShowcaseProductImage");
    const fallbackMessage = document.getElementById("homeShowcaseImageFallback");
    if (!image) return;

    const productName = product?.name || "Selected design";
    const customDesignSelected = product?.slug === "custom-idea";
    const requestedUrl = customDesignSelected
      ? customReferenceImageDataUrl
      : (product?.referenceImageUrl || product?.imageUrl || "");
    const requestedAlt = isWallHangingProduct(product) ? `${productName} design reference` : `${productName} handmade beaded keychain`;

    const showFallbackMessage = (message = `No approved image is currently available for ${productName}.`) => {
      image.classList.remove("is-changing");
      image.removeAttribute("src");
      image.hidden = true;
      if (fallbackMessage) {
        fallbackMessage.textContent = message;
        fallbackMessage.hidden = false;
      }
    };

    if (!requestedUrl) {
      if (!customDesignSelected) {
        console.warn(`[Forever Beaded] No selected design image is available for: ${productName}`);
      }
      showFallbackMessage(customDesignSelected
        ? "Your Custom Treasure"
        : (product ? undefined : "Please choose an available design."));
      return;
    }

    if (image.getAttribute("src") === requestedUrl) {
      image.alt = requestedAlt;
      image.hidden = false;
      if (fallbackMessage) fallbackMessage.hidden = true;
      image.classList.remove("is-changing");
      return;
    }

    const requestId = ++showcaseImageRequest;
    image.classList.add("is-changing");

    const commitImage = (url, alt) => {
      if (requestId !== showcaseImageRequest) return;
      image.src = url;
      image.alt = alt;
      image.hidden = false;
      if (fallbackMessage) fallbackMessage.hidden = true;
      requestAnimationFrame(() => image.classList.remove("is-changing"));
    };

    const preload = new Image();
    preload.onload = () => commitImage(requestedUrl, requestedAlt);
    preload.onerror = () => {
      if (requestId !== showcaseImageRequest) return;
      console.warn(`[Forever Beaded] Unable to load selected design image: ${requestedUrl}`);
      showFallbackMessage();
    };
    preload.src = requestedUrl;
  };

  const wallHanging = window.FOREVER_BEADED_WALL_HANGING;
  const wallHangingPreviewSlug = () => wallHanging?.product.slug;
  const isWallHangingProduct = product => Boolean(wallHanging && product === wallHanging.product);
  const isWallHangingPreviewSelected = () => Boolean(wallHangingPreviewSlug()
    && document.getElementById("homeTreasureDesign")?.value === wallHangingPreviewSlug());

  const getSelectedProduct = () => {
    if (isWallHangingPreviewSelected()) return wallHanging.product;
    const designDropdown = document.getElementById("homeTreasureDesign");
    const selectedSlug = String(designDropdown?.value || "").trim();
    const selectedProduct = productCatalogue.find(product => product.slug === selectedSlug);
    if (selectedSlug && !selectedProduct) {
      console.warn(`[Forever Beaded] Selected product is missing from the catalogue: ${selectedSlug}`);
      return null;
    }
    if (!selectedSlug && invalidRequestedDesign()) return null;
    return selectedProduct || fallbackProduct;
  };

  const isCustomProduct = (product) => product?.slug === "custom-idea";

  const setProductImage = (image, frame, product, url, label) => {
    if (!image || !product) return;
    const placeholderTarget = frame || image;
    if (placeholderTarget) {
      placeholderTarget.dataset.placeholder = "";
      placeholderTarget.classList.remove("image-missing");
    }
    if (!url) {
      image.dataset.designPhotoUrl = "";
      image.removeAttribute("src");
      image.hidden = true;
      image.alt = `${product.name} approved image unavailable`;
      if (placeholderTarget) {
        placeholderTarget.dataset.placeholder = `${product.name} approved image unavailable`;
        placeholderTarget.classList.add("image-missing");
      }
      return;
    }
    image.dataset.designPhotoUrl = url;
    image.hidden = true;
    image.removeAttribute("src");
    image.onload = () => {
      if (image.dataset.designPhotoUrl === url) {
        image.hidden = false;
      }
    };
    image.onerror = () => {
      if (image.dataset.designPhotoUrl !== url) return;
      image.removeAttribute("src");
      image.hidden = true;
      image.alt = `${product.name} approved image unavailable`;
      if (placeholderTarget) {
        placeholderTarget.dataset.placeholder = `${product.name} approved image unavailable`;
        placeholderTarget.classList.add("image-missing");
      }
    };
    image.src = url;
    image.alt = `${product.name} ${label}`;
  };

  const updateProductImages = (product) => {
    const referenceImage = document.getElementById("homeReferenceImage");
    const referenceFrame = referenceImage?.closest(".workspace-photo-primary");
    const selectedPhoto = document.getElementById("homeSelectedProductPhoto");
    const selectedFrame = selectedPhoto?.closest(".home-selected-product-photo");
    const referenceProductPhoto = document.getElementById("homeReferenceProductPhoto");
    const referenceProductFrame = referenceProductPhoto?.closest(".home-reference-product-photo");
    if (!product) {
      updateShowcaseProductImage(null);
      [referenceImage, selectedPhoto, referenceProductPhoto].forEach((image) => {
        if (!image) return;
        image.removeAttribute("src");
        image.hidden = true;
        image.closest(".workspace-photo-primary, .home-selected-product-photo, .home-reference-product-photo")
          ?.classList.add("image-missing");
      });
      return;
    }

    updateShowcaseProductImage(product);

    const designPhotoUrl = product.referenceImageUrl || product.imageUrl;
    setProductImage(referenceImage, referenceFrame, product, designPhotoUrl, "reference image");
    setProductImage(selectedPhoto, selectedFrame, product, product.imageUrl || designPhotoUrl, "product photo");
    setProductImage(referenceProductPhoto, referenceProductFrame, product, product.previewImageUrl || designPhotoUrl, "reference photo");

    [referenceFrame, selectedFrame, referenceProductFrame].forEach((frame) => {
      if (!frame) return;
      Array.from(frame.classList)
        .filter(className => className.startsWith("focus-"))
        .forEach(className => frame.classList.remove(className));
      if (product.photoFocusClass) frame.classList.add(product.photoFocusClass);
    });
  };

  const hardwareToneClass = (hardware) => (
    String(hardware || "").trim().toLowerCase() === "silver" ? "silver" : "gold"
  );

  const hardwareMarkup = (hardware) => `
    <span class="preview-hardware preview-hardware-${hardwareToneClass(hardware)}" aria-hidden="true">
      <span class="preview-hardware-ring"></span>
      <span class="preview-hardware-link"></span>
      <span class="preview-hardware-clasp"></span>
    </span>`;

  const productUsesSelectableHardware = (product) => product?.requiresHardwareSelection !== false
    && Array.isArray(product?.hardwareOptions)
    && product.hardwareOptions.length > 0;

  const currentHardwareValue = (product = getSelectedProduct()) => {
    if (!productUsesSelectableHardware(product)) return "";
    const selected = document.getElementById("homeTreasureHardware")?.value || "";
    return product.hardwareOptions.includes(selected) ? selected : product.hardwareOptions[0];
  };

  const syncHardwareControls = (product = getSelectedProduct()) => {
    const field = document.getElementById("homeTreasureHardwareField");
    const select = document.getElementById("homeTreasureHardware");
    const previewCard = document.getElementById("homeHardwarePreviewCard");
    const enabled = productUsesSelectableHardware(product);
    const wallFinish = document.getElementById("wallHangingFinishField");
    if (wallFinish) {
      wallFinish.hidden = !isWallHangingProduct(product);
      document.getElementById("wallHangingFinish").disabled = wallFinish.hidden;
    }
    if (field) field.hidden = !enabled;
    if (previewCard) previewCard.hidden = !enabled;
    if (select) {
      select.disabled = !enabled;
      if (enabled && !product.hardwareOptions.includes(select.value)) select.value = product.hardwareOptions[0];
    }
  };

  const syncHardwarePreviewSample = (product = getSelectedProduct()) => {
    const sample = document.getElementById("homeHardwarePreviewSample");
    const text = document.getElementById("homeHardwarePreviewText");
    syncHardwareControls(product);
    const hardware = currentHardwareValue(product);
    if (!productUsesSelectableHardware(product)) {
      if (sample) sample.replaceChildren();
      if (text) text.textContent = product?.attachmentDescription || "No separate hardware selection";
      return;
    }
    const tone = hardwareToneClass(hardware);
    if (sample) {
      sample.className = `hardware-preview-sample has-${tone}-hardware`;
      sample.innerHTML = hardwareMarkup(hardware);
    }
    if (text) {
      text.textContent = tone === "silver"
        ? "Silver ring and clasp"
        : "Gold ring and clasp";
    }
  };

  const renderColourSwatches = (preview, colours) => {
    preview.className = "home-preview-beads home-preview-swatches";
    preview.innerHTML = colours.map((colour) => `<span class="preview-colour-swatch" style="--bead:${colour}"></span>`).join("");
  };

  const productReferenceImage = (product) => (
    product?.previewImageUrl || product?.referenceImageUrl || product?.imageUrl || ""
  );

  const renderReferencePreview = (preview, product, compact = false) => {
    if (!preview) return;
    const referenceUrl = productReferenceImage(product);
    preview.className = `home-preview-beads design-reference-preview${compact ? " is-compact" : ""}`;
    preview.removeAttribute("data-placeholder");
    preview.dataset.design = product?.slug || "unavailable";
    preview.dataset.previewMode = "reference";
    preview.innerHTML = referenceUrl
      ? `<img src="${escapeHtml(referenceUrl)}" alt="${escapeHtml(product?.name || "Selected design")} approved design reference"><p class="custom-preview-caption">Design reference — your selected colours are listed below.</p>${product?.previewNote && !compact ? `<p class="design-reference-note">${escapeHtml(product.previewNote)}</p>` : ""}`
      : `<p class="design-reference-missing">No approved preview image is available for ${escapeHtml(product?.name || "this design")}. Your selected design and options will still be included with the request.</p>`;
  };

  const previewSelectionRows = (selections) => [
    { label: selections?.mainLabel || "Main", colour: selections?.mainColour || "Purple" },
    ...(selections?.partSelections || []).map(selection => ({ label: selection.part, colour: selection.colour })),
    { label: "Accent", colour: selections?.accentColour || "Gold" }
  ].filter(selection => !isNoColour(selection.colour));

  const renderPreviewSelectionLegend = (selections, product, hardware) => {
    const legend = document.getElementById("homePreviewSelectionLegend");
    if (!legend) return;
    const colourRows = previewSelectionRows(selections).map(selection => `
      <li><span class="preview-selection-swatch" style="--selection-colour:${normalizeColour(selection.colour)}" aria-hidden="true"></span><span>${escapeHtml(selection.label)}</span><strong>${escapeHtml(selection.colour)}</strong></li>
    `).join("");
    const attachmentRow = productUsesSelectableHardware(product)
      ? `<li><span class="preview-selection-swatch is-${hardwareToneClass(hardware)}-hardware" aria-hidden="true"></span><span>Hardware</span><strong>${escapeHtml(hardware)}</strong></li>`
      : `<li><span class="preview-selection-swatch is-attachment" aria-hidden="true"></span><span>Construction</span><strong>${escapeHtml(product?.attachmentDescription || "Product-specific construction")}</strong></li>`;
    legend.innerHTML = `<p>Selected colours and construction</p><ul>${colourRows}${attachmentRow}</ul>`;
  };

  const renderBeadPattern = (preview, product, colours, selections) => {
    if (isWallHangingProduct(product)) {
      wallHanging.render(preview,selections,getPersonalizationState().text,normalizeColour);
      return;
    }
    const pattern = product?.previewPattern;
    preview.className = "home-preview-beads";
    preview.removeAttribute("data-placeholder");
    preview.dataset.design = product?.slug || "custom-idea";
    preview.dataset.previewMode = product?.customerPreviewMode || "reference";

    if (isCustomProduct(product)) {
      renderColourSwatches(preview, colours);
      return;
    }

    if (product?.customerPreviewMode !== "colour-responsive" || !Array.isArray(pattern) || !pattern.length) {
      renderReferencePreview(preview, product, true);
      return;
    }

    const maxCols = Math.max(...pattern.map(bead => Number(bead.x) || 1));
    const maxRows = Math.max(...pattern.map(bead => Number(bead.y) || 1));
    preview.style.setProperty("--home-preview-cols", maxCols);
    preview.style.setProperty("--home-preview-rows", maxRows);
    preview.innerHTML = pattern.map((bead) => {
      const code = String(bead.c || "a").charAt(0).toLowerCase();
      const colourIndex = Math.max(0, code.charCodeAt(0) - 97);
      const colour = colours[colourIndex % colours.length] || "#8f8f8f";
      const x = Math.max(1, Number(bead.x) || 1);
      const y = Math.max(1, Number(bead.y) || 1);
      return `<span class="preview-bead" style="--bead:${colour};grid-column:${x};grid-row:${y}"></span>`;
    }).join("");
  };

  const designDropdownGroups = [
    { label: "Flower Garden", categories: ["Flower"], collections: ["Flower"], slugs: ["flower"] },
    { label: "Butterfly Garden", categories: ["Butterfly"], collections: ["Butterfly"], slugs: ["natalies-butterfly", "butterfly-with-flowers"] },
    { label: "Pond Friends", categories: ["Pond Friends"], collections: ["Pond Friends"] },
    { label: "Animal Friends", categories: ["Animals"] },
    { label: "Birds of the Sky", categories: ["Birds"] },
    { label: "Ocean Friends", categories: ["Ocean Animals", "Arctic Ocean Animals"] },
    { label: "Sandy Beaches", categories: ["Sandy Beaches"] },
    { label: "Tiny Garden Friends", categories: ["Tiny Garden Friends"], slugs: ["mushroom"] },
    { label: "Enchanted Beings", categories: ["Enchanted Beings"] },
    { label: "Outer Space", categories: ["Outer Space"] },
    { label: "Flags of the World", categories: ["Flags"] },
    { label: "Sports", categories: ["Sports"] },
    { label: "Back to School", categories: ["Back to School"] },
    { label: "Faith Collection", categories: ["Faith"] },
    { label: "Sweet Treats", categories: ["Sweet Treats"] },
    { label: "Christmas Collection", categories: ["Christmas Collection"], collections: ["Christmas Collection"] },
    { label: "Monthly Exclusive", categories: ["Monthly Exclusives"] },
    { label: "Valentine's Collection", categories: ["Valentine's"], collections: ["Valentine's"] },
    { label: "Accessories & Bracelets", categories: ["Accessories"] },
    { label: "Fall Collection", categories: ["Fall Collection"], collections: ["Fall Collection"] },
    { label: "Superhero Collection", categories: ["Superhero"] },
    { label: "Mother's Day", categories: ["Mother's Day"], collections: ["Mother's Day"] },
    { label: "Father's Day", categories: ["Father's Day"] }
  ];

  const productMatchesDesignGroup = (product, group) => {
    const collections = Array.isArray(product.collections) ? product.collections : [];
    return (group.slugs || []).includes(product.slug)
      || (group.collections || []).some(collection => collections.includes(collection))
      || (group.categories || []).includes(product.category);
  };

  const designGroupLabelForProduct = (product) => {
    const categoryGroup = designDropdownGroups.find(group => (group.categories || []).includes(product.category));
    const configuredGroup = categoryGroup
      || designDropdownGroups.find(group => productMatchesDesignGroup(product, group));
    return configuredGroup?.label || String(product.category || "Other Treasures").trim() || "Other Treasures";
  };

  const populateDesignOptions = () => {
    const select = document.getElementById("homeTreasureDesign");
    const selectableProducts = productCatalogue.filter(isSelectableProduct);
    if (!select || !selectableProducts.length) return;
    const currentValue = select.value;
    const customIdea = selectableProducts.find(product => product.slug === "custom-idea");
    const productsByGroup = new Map(designDropdownGroups.map(group => [group.label, []]));

    selectableProducts
      .filter(product => product.slug !== "custom-idea")
      .forEach((product) => {
        const label = designGroupLabelForProduct(product);
        if (!productsByGroup.has(label)) productsByGroup.set(label, []);
        productsByGroup.get(label).push(product);
      });

    const groups = [...productsByGroup.entries()].map(([label, products]) => {
      if (!products.length) return "";
      const options = products
        .map(product => `<option value="${product.slug}">${product.name}</option>`)
        .join("");
      return `<optgroup label="${label}">${options}</optgroup>`;
    });
    const customIdeaOption = customIdea
      ? `<optgroup label="Custom Design"><option value="${customIdea.slug}">${customIdea.name}</option></optgroup>`
      : "";
    const invalidOption = invalidRequestedDesign()
      ? '<option value="" disabled>Please choose an available design</option>'
      : "";
    select.innerHTML = [invalidOption, ...groups, customIdeaOption].filter(Boolean).join("");
    const wallHangingSlug = wallHangingPreviewSlug();
    if (wallHangingSlug) {
      const group = document.createElement("optgroup");
      group.label = "December Limited Edition";
      group.append(new Option(wallHanging.product.name, wallHangingSlug));
      select.append(group);
    }
    if (invalidRequestedDesign()) {
      select.value = "";
    } else {
      const currentProduct = selectableProducts.find(product => product.slug === currentValue);
      select.value = wallHangingSlug && currentValue === wallHangingSlug
        ? wallHangingSlug : currentProduct?.slug || fallbackProduct?.slug || selectableProducts[0].slug;
    }
  };

  const requestedDesignValue = () => {
    const params = new URLSearchParams(window.location.search);
    return String(params.get("design") || params.get("product") || "").trim().toLowerCase();
  };

  const productForRequestedSlug = (slug) => productCatalogue.find(product => (
    product.slug === slug || product.legacySlugs?.includes(slug)
  ));

  const requestedDesignSlug = () => {
    const requested = requestedDesignValue();
    if (requested && requested === wallHangingPreviewSlug()) return requested;
    const product = productForRequestedSlug(requested);
    return product && isSelectableProduct(product) ? product.slug : "";
  };

  const invalidRequestedDesign = () => Boolean(requestedDesignValue() && !requestedDesignSlug());

  const applyRequestedIdea = () => {
    const params = new URLSearchParams(window.location.search);
    const requestedIdea = String(params.get("idea") || "").trim();
    const description = document.getElementById("homeCustomDescription");
    if (!requestedIdea || !description || description.value.trim()) return false;
    description.value = requestedIdea;
    description.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  };

  const applyRequestedDesignSelection = () => {
    const requested = requestedDesignSlug();
    const select = document.getElementById("homeTreasureDesign");
    if (!requested || !select) return false;
    const selectionChanged = select.value !== requested;
    select.value = requested;
    const requestedProduct = productForRequestedSlug(requested);
    const colours = document.getElementById("homeTreasureColours");
    if (colours && requestedProduct?.defaultColours?.length) {
      colours.value = requestedProduct.defaultColours.map(titleCase).join(", ");
    }
    select.dispatchEvent(new Event("change", { bubbles: true }));
    applyRequestedIdea();
    return selectionChanged;
  };

  const scrollToRequestedDesign = () => {
    if (!requestedDesignValue()) return;
    const target = document.getElementById("homeDesignBuilder");
    if (!target) return;
    window.requestAnimationFrame(() => {
      target.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
      });
      document.getElementById("homeTreasureDesign")?.focus({ preventScroll: true });
    });
  };

  const normalizePersonalizationTextInput = () => {
    const input = document.getElementById("homePersonalizationText");
    if (!input) return "";
    return input.value.trim();
  };

  const getPersonalizationState = () => {
    const text = normalizePersonalizationTextInput();
    return text
      ? { type: "name", text, phrase: `product name / personalization: ${text}` }
      : { type: "none", text: "", phrase: "no personalization" };
  };

  const syncPersonalizationField = () => {
    const textWrap = document.getElementById("homePersonalizationTextWrap");
    const input = document.getElementById("homePersonalizationText");
    const label = document.getElementById("homePersonalizationLabelText");
    if (!textWrap || !input) return;
    const product = getSelectedProduct();
    const supportsPersonalization = product?.supportsPersonalization !== false;
    if (!supportsPersonalization) {
      input.value = "";
      input.disabled = true;
      input.required = false;
      input.setCustomValidity("");
      textWrap.hidden = true;
      textWrap.setAttribute("aria-hidden", "true");
      textWrap.classList.remove("is-visible");
      return;
    }
    input.disabled = false;
    textWrap.hidden = false;
    textWrap.setAttribute("aria-hidden", "false");
    textWrap.classList.add("is-visible");
    input.required = false;
    input.maxLength = Math.min(40, Math.max(1, Number(product?.personalizationMaxLength) || 40));
    input.placeholder = String(product?.personalizationPlaceholder || "e.g. Natalie");
    if (label) label.textContent = String(product?.personalizationLabel || "Personalization / Name");
    const letteringHelp=document.getElementById("wallHangingLetteringHelp");
    if(letteringHelp) letteringHelp.hidden=!isWallHangingProduct(product);
    if(isWallHangingProduct(product)) input.setAttribute("aria-describedby","wallHangingLetteringHelp");
    else if(input.getAttribute("aria-describedby")==="wallHangingLetteringHelp") input.removeAttribute("aria-describedby");
    input.setCustomValidity("");
  };

  const validatePersonalization = (report = true) => {
    const input = document.getElementById("homePersonalizationText");
    const state = getPersonalizationState();
    if (!input || state.type === "none") return true;

    const message = "";
    input.setCustomValidity(message);
    if (message && report) {
      input.reportValidity();
      setOrderStatus(message, true);
      return false;
    }
    return !message;
  };

  const customizerColourOptions = [
    "White", "Cream", "Pearl", "Yellow", "Gold", "Orange", "Red", "Pink", "Coral",
    "Purple", "Lavender", "Blue", "Navy", "Turquoise", "Teal", "Green",
    "Lime", "Brown", "Grey", "Black", "Silver"
  ];
  const optionalCustomizerColourOptions = ["No Color", ...customizerColourOptions];

  const colourPartsForProduct = (product) => {
    if (Array.isArray(product?.previewColourParts) && product.previewColourParts.length) {
      return product.previewColourParts;
    }
    const value = `${product?.slug || ""} ${product?.name || ""} ${product?.category || ""}`.toLowerCase();
    if (/unicorn/.test(value)) return ["Ears", "Eyes", "Mane", "Tail", "Horn", "Body details"];
    if (/butterfl|dragonfl|bee/.test(value)) return ["Wings", "Wing details", "Body", "Antennae"];
    if (/flower|rose|daisy|sunflower|bouquet|tulip/.test(value)) return ["Petals", "Centre", "Stem", "Leaves"];
    if (/bird|owl|penguin|chick/.test(value)) return ["Wings", "Beak", "Eyes", "Tail", "Body details"];
    if (/fish|whale|dolphin|shark|lobster|octopus|turtle|ocean/.test(value)) return ["Fins", "Eyes", "Tail", "Body details"];
    if (/frog/.test(value)) return ["Body", "Arms and legs", "Fingers and toes"];
    if (/dog|puppy|cat|panda|monkey|giraffe|lion|bear|gecko|animal/.test(value)) return ["Eyes", "Ears", "Mouth", "Tail", "Body details"];
    if (/car|truck|vehicle/.test(value)) return ["Wheels", "Windows", "Body details"];
    if (/rocket|space/.test(value)) return ["Window", "Fins", "Flame", "Body details"];
    if (/ice.?cream|cupcake|cake|treat|latte/.test(value)) return ["Top", "Drizzle", "Base", "Small details"];
    if (/heart/.test(value)) return ["Border", "Centre", "Small details"];
    return ["Body details", "Small details"];
  };

  const colourOptionMarkup = (selected, optional = true) => (optional ? optionalCustomizerColourOptions : customizerColourOptions)
    .map(colour => `<option value="${colour}"${colour === selected ? " selected" : ""}>${colour}</option>`)
    .join("");

  const swatchMarkup = (name, selected, optional = false) => (optional ? optionalCustomizerColourOptions : customizerColourOptions).map(colour => {
    const value = isNoColour(colour) ? "transparent" : normalizeColour(colour);
    const noColourClass = isNoColour(colour) ? " is-no-colour" : "";
    return `<label class="colour-swatch-option${noColourClass}" title="${colour}"><input type="radio" name="${name}" value="${colour}"${colour === selected ? " checked" : ""}><span class="colour-swatch-dot" style="--swatch:${value}"></span><span class="sr-only">${colour}</span></label>`;
  }).join("");

  const syncDesignColourControls = (product) => {
    const customizer = document.getElementById("homeColourCustomizer");
    const main = document.getElementById("homeMainColourSwatches");
    const accent = document.getElementById("homeAccentColourSwatches");
    const parts = document.getElementById("homePartColourControls");
    if (!customizer || !main || !accent || !parts) return;
    const wall=isWallHangingProduct(product);
    const mainLabel=wall?"Background":"Main";
    const heading=document.getElementById("homeMainColourHeading");
    const help=document.getElementById("homeMainColourHelp");
    if(heading) heading.textContent=wall?"Main Colour — Background":"Main Colour";
    if(help) help.textContent=wall?"Choose the background bead colour.":"Choose the main or base colour of the design.";
    main.setAttribute("aria-label",mainLabel+" colour");

    const slug = product?.slug || "custom-idea";
    if (customizer.dataset.design !== slug) {
      const defaults = (product?.defaultColours || ["Purple", "Cream", "Gold"]).map(titleCase);
      const mainDefault = customizerColourOptions.includes(defaults[0]) ? defaults[0] : "Purple";
      const accentDefault = isCustomProduct(product) || product?.previewSupportsAccent === false
        ? "No Color"
        : (wall ? wallHanging.product.previewAccentDefault : customizerColourOptions.includes(defaults[2]) ? defaults[2] : "Gold");
      main.innerHTML = swatchMarkup("mainColour", mainDefault);
      accent.innerHTML = swatchMarkup("accentColour", accentDefault, true);
      parts.innerHTML = colourPartsForProduct(product).map((part, index) => {
        const verifiedDefault = product?.previewPartDefaults?.[part];
        const selected = isCustomProduct(product) && index > 0
          ? "No Color"
          : (customizerColourOptions.includes(verifiedDefault)
            ? verifiedDefault
            : customizerColourOptions.includes(defaults[(index + 1) % defaults.length])
            ? defaults[(index + 1) % defaults.length]
            : "Cream");
        return `<label class="part-colour-row"><span>${part}</span><select name="partColour" data-part="${part}">${colourOptionMarkup(selected, !wall)}</select></label>`;
      }).join("");
      customizer.dataset.design = slug;
    }

    const accentGroup = accent.closest(".colour-control-group");
    if (accentGroup) accentGroup.hidden = product?.previewSupportsAccent === false;

    const mainColour = main.querySelector('input:checked')?.value || "Purple";
    const accentColour = accent.querySelector('input:checked')?.value || "Gold";
    const partSelections = [...parts.querySelectorAll("select[data-part]")].map(select => ({
      part: select.dataset.part,
      colour: select.value
    }));
    parts.querySelectorAll("select[data-part]").forEach(select => {
      select.style.setProperty("--selected-colour", isNoColour(select.value) ? "transparent" : normalizeColour(select.value));
      select.setAttribute("aria-label", `${select.dataset.part}: ${select.value}`);
    });
    const mainSelected = document.getElementById("homeMainColourSelected");
    if (mainSelected) {
      mainSelected.value = `Selected: ${mainColour}`;
      mainSelected.textContent = `Selected: ${mainColour}`;
      mainSelected.style.setProperty("--selected-colour", normalizeColour(mainColour));
    }
    const accentSelected = document.getElementById("homeAccentColourSelected");
    if (accentSelected) {
      accentSelected.value = `Selected: ${accentColour}`;
      accentSelected.textContent = `Selected: ${accentColour}`;
      accentSelected.style.setProperty("--selected-colour", isNoColour(accentColour) ? "transparent" : normalizeColour(accentColour));
    }
    const summary = [mainColour, ...partSelections.map(selection => selection.colour), accentColour]
      .filter((colour) => !isNoColour(colour))
      .filter((colour, index, list) => list.indexOf(colour) === index);
    const colourInput = document.getElementById("homeTreasureColours");
    if (colourInput) colourInput.value = summary.join(", ");
    const placementInput = document.getElementById("homeColourPlacement");
    if (placementInput) {
      placementInput.value = [
        `Main: ${mainColour}`,
        ...partSelections.filter((selection) => !isNoColour(selection.colour)).map(selection => `${selection.part}: ${selection.colour}`),
        ...(isNoColour(accentColour) ? [] : [`Accent: ${accentColour}`])
      ].join("; ");
    }
    return { mainColour, accentColour, partSelections, mainLabel };
  };

  const renderFinishedTreasurePicture = (preview, product, selections, renderOptions = {}) => {
    if (isWallHangingProduct(product)) {
      wallHanging.render(preview,selections,getPersonalizationState().text,normalizeColour);
      return;
    }
    preview.className = "home-preview-beads finished-custom-preview";
    preview.removeAttribute("data-placeholder");
    preview.dataset.design = product?.slug || "unavailable";
    const allowUnverifiedPattern = renderOptions.allowUnverifiedPattern === true;
    const patternIsApproved = product?.patternVerificationStatus === "verified";
    if (product?.previewMode !== "colour-responsive" || (!patternIsApproved && !allowUnverifiedPattern)) {
      renderReferencePreview(preview, product);
      return;
    }
    const mainHex = normalizeColour(selections?.mainColour || "Purple");
    const accentHex = isNoColour(selections?.accentColour) ? mainHex : normalizeColour(selections?.accentColour || "Gold");
    const chosenPart = (name, fallback = selections?.mainColour || "Purple") => {
      const match = selections?.partSelections?.find(selection => selection.part.toLowerCase() === name.toLowerCase());
      return isNoColour(match?.colour) ? normalizeColour(fallback) : normalizeColour(match?.colour || fallback);
    };
    const value = `${product?.slug || ""} ${product?.name || ""}`.toLowerCase();
    const bead = (cx, cy, rx, ry, fill, extra = "") => `<g class="preview-pony-bead" ${extra}><ellipse class="preview-bead-depth" cx="${cx+rx*.08}" cy="${cy+ry*.18}" rx="${rx}" ry="${ry}"/><ellipse class="preview-bead-shape" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/><ellipse class="preview-bead-shine" cx="${cx-rx*.24}" cy="${cy-ry*.3}" rx="${rx*.35}" ry="${ry*.24}"/><ellipse class="preview-bead-glint" cx="${cx-rx*.38}" cy="${cy-ry*.38}" rx="${Math.max(1.8,rx*.11)}" ry="${Math.max(1.5,ry*.09)}"/><ellipse class="preview-bead-rim" cx="${cx}" cy="${cy}" rx="${Math.max(4.2,rx*.25)}" ry="${Math.max(3.6,ry*.23)}"/><ellipse class="preview-bead-hole" cx="${cx}" cy="${cy}" rx="${Math.max(2.7,rx*.14)}" ry="${Math.max(2.3,ry*.13)}"/></g>`;
    const letterBead = (cx, cy, rx, ry, letter) => `<g class="preview-letter-bead">${bead(cx,cy,rx,ry,"#f7f4ef")}<text x="${cx}" y="${cy + ry * .32}" text-anchor="middle" fill="#171217" font-family="Inter,Arial,sans-serif" font-size="${Math.max(10, ry * 1.05)}" font-weight="900">${String(letter || "").replace(/[<>&]/g, "")}</text></g>`;
    const beadSet = (points, fill, part, size = [18, 15]) => `<g data-preview-part="${part}">${points.map(([x,y,rx=size[0],ry=size[1]]) => bead(x,y,rx,ry,fill)).join("")}</g>`;
    const personalization = renderOptions.personalization !== undefined
      ? String(renderOptions.personalization || "").trim()
      : (document.getElementById("homePersonalizationText")?.value.trim() || "");
    const attachmentArtwork = () => {
      if (product?.productType === "bracelet") {
        return '<ellipse class="preview-bracelet-cord" cx="296" cy="255" rx="178" ry="126" fill="none" stroke="#f3f0ea" stroke-width="8"/>';
      }
      if (product?.productType === "ornament") {
        return '<path class="preview-ornament-cord" d="M278 86 C278 34 314 24 314 86" fill="none" stroke="#f5f2ea" stroke-width="8" stroke-linecap="round"/>';
      }
      return '<path class="preview-cord" d="M296 82 C296 48 320 34 346 34"/><circle cx="328" cy="52" r="28" fill="none" stroke="#c9a653" stroke-width="12"/>';
    };
    let artwork = "";

    if (product?.previewRendererKind === "flower-lanyard") {
      const petals = chosenPart("Petals");
      const centre = chosenPart("Centre", selections?.accentColour);
      const flowerColours = [mainHex, petals, accentHex, centre];
      const flower = (cx, cy, colour, index) => {
        const petalPoints = [[0,-18],[17,-6],[11,15],[-11,15],[-17,-6]];
        return `<g data-preview-part="${index % 2 ? "Petals" : "Main Colour"}">${petalPoints.map(([dx,dy]) => bead(cx+dx,cy+dy,11,10,colour)).join("")}${bead(cx,cy,9,8,centre)}</g>`;
      };
      const leftFlowers = [[222,132],[205,190],[192,249],[189,308],[207,366]];
      const rightFlowers = [[370,132],[387,190],[400,249],[403,308],[385,366]];
      artwork = `
        <path class="preview-cord" d="M222 104 Q182 205 186 314 Q188 398 296 438 Q404 398 406 314 Q410 205 370 104"/>
        ${leftFlowers.map(([x,y],index) => flower(x,y,flowerColours[index % flowerColours.length],index)).join("")}
        ${rightFlowers.map(([x,y],index) => flower(x,y,flowerColours[(index+2) % flowerColours.length],index)).join("")}
        ${flower(296,410,flowerColours[1],10)}
        <circle cx="296" cy="468" r="24" fill="none" stroke="#c9a653" stroke-width="11"/>
        <path d="M296 438 L296 445" stroke="#c9a653" stroke-width="10" stroke-linecap="round"/>`;
    } else if (product?.previewRendererKind === "butterfly-construction") {
      const wings = chosenPart("Wings");
      const details = chosenPart("Wing details", selections?.accentColour);
      const body = chosenPart("Body");
      const antennae = chosenPart("Antennae", "Black");
      const mainBeads = [[244,142],[210,128],[174,132],[139,151],[110,179],[91,213],[101,249],[132,269],[176,272],[222,252],[348,142],[382,128],[418,132],[453,151],[482,179],[501,213],[491,249],[460,269],[416,272],[370,252],[244,285],[218,310],[207,343],[226,373],[258,385],[348,285],[374,310],[385,343],[366,373],[334,385]];
      const wingBeads = [[220,164],[184,158],[150,172],[122,198],[126,231],[160,247],[197,235],[229,211],[372,164],[408,158],[442,172],[470,198],[466,231],[432,247],[395,235],[363,211],[257,303],[241,331],[250,359],[342,303],[351,331],[342,359]];
      const detailBeads = [[184,194],[148,210],[213,319],[408,194],[444,210],[379,319]];
      const bodyBeads = [[296,154,22,19],[296,195,23,20],[296,238,23,20],[296,281,22,19],[296,321,20,18],[296,358,18,16]];
      const antennaBeads = [[274,116,12,10],[252,98,11,9],[230,90,10,8],[318,116,12,10],[340,98,11,9],[362,90,10,8]];
      const accentBeads = [[296,112,14,12],[92,232,11,9],[500,232,11,9],[238,396,11,9],[354,396,11,9]];
      artwork = `
        <path class="preview-cord" d="M252 78 C252 48 275 32 299 32 C324 32 345 51 342 76"/>
        <circle cx="296" cy="52" r="28" fill="none" stroke="#c9a653" stroke-width="12"/>
        <path class="preview-cord" d="M296 82 L296 392 M87 224 Q176 277 269 224 M323 224 Q416 277 505 224"/>
        ${beadSet(mainBeads,mainHex,"Main Colour")}
        ${beadSet(wingBeads,wings,"Wings")}
        ${beadSet(detailBeads,details,"Wing details",[15,13])}
        ${beadSet(bodyBeads,body,"Body")}
        ${beadSet(antennaBeads,antennae,"Antennae")}
        ${beadSet(accentBeads,accentHex,"Accent Colour",[12,10])}`;
    } else if (product?.previewRendererKind === "frog-construction") {
      const body = chosenPart("Body", selections?.mainColour);
      const limbs = chosenPart("Arms and legs", selections?.mainColour);
      const extremities = chosenPart("Fingers and toes", "Black");
      const bodyRows = [
        { y: 132, xs: [270,296,322], red: [1] },
        { y: 160, xs: [244,270,296,322,348], red: [0,4] },
        { y: 188, xs: [226,250,274,298,322,346,370], red: [2,5] },
        { y: 216, xs: [218,242,266,290,314,338,362,386], red: [1,4,7] },
        { y: 244, xs: [224,248,272,296,320,344,368], red: [2,5] },
        { y: 272, xs: [234,258,282,306,330,354], red: [1,4] },
        { y: 300, xs: [246,270,294,318,342], red: [0,3] }
      ];
      const bodyBeads = bodyRows.map(row => row.xs.map((x,index) => bead(x,row.y,15.8,13.5,row.red.includes(index) ? accentHex : body)).join("")).join("");
      const leftArm = [[203,211],[178,225],[152,239],[126,251],[101,260]];
      const rightArm = leftArm.map(([x,y]) => [592-x,y]);
      const leftLeg = [[242,302],[219,324],[197,347],[176,370],[157,392]];
      const rightLeg = leftLeg.map(([x,y]) => [592-x,y]);
      const limbBeads = (points, reverse = false) => points.map(([x,y],index) => bead(x,y,16,13,index === 2 ? accentHex : limbs,`transform="rotate(${reverse ? -26 : 26} ${x} ${y})"`)).join("");
      const cluster = (cx,cy) => [[0,0],[-14,13],[14,13]].map(([dx,dy]) => bead(cx+dx,cy+dy,13,11,extremities)).join("");
      artwork = `
        <g class="preview-frog-hardware" aria-hidden="true">
          <circle cx="296" cy="69" r="34" fill="none" stroke="#c9a653" stroke-width="12"/>
          <path d="M281 41 C264 11 288 -1 310 9 C328 17 332 38 317 52 L303 63 L289 50 C282 45 278 43 281 41 Z" fill="#c9a653" stroke="#80652b" stroke-width="3"/>
          <path d="M307 17 Q324 25 314 41" fill="none" stroke="#fff3bd" stroke-width="4" stroke-linecap="round"/>
        </g>
        <g class="preview-frog-cord" aria-hidden="true">
          <path d="M296 94 C270 102 246 111 226 130 C208 149 211 260 241 310"/>
          <path d="M296 94 C322 102 346 111 366 130 C384 149 381 260 351 310"/>
          <path d="M222 199 Q156 222 91 266 M370 199 Q436 222 501 266"/>
          <path d="M252 286 Q201 338 147 405 M340 286 Q391 338 445 405"/>
          <path d="M296 105 L296 314"/>
        </g>
        <g data-preview-part="Body">${bodyBeads}</g>
        <g data-preview-part="Arms and legs">${limbBeads(leftArm)}${limbBeads(rightArm,true)}${limbBeads(leftLeg,true)}${limbBeads(rightLeg)}</g>
        <g data-preview-part="Fingers and toes">${cluster(76,260)}${cluster(516,260)}${cluster(142,405)}${cluster(450,405)}</g>
        <circle cx="296" cy="103" r="8" fill="none" stroke="#f7f2eb" stroke-width="6"/>`;
    } else if (product?.previewRendererKind === "unicorn-construction") {
      const ears = chosenPart("Ears");
      const eyes = chosenPart("Eyes", "Black");
      const mane = chosenPart("Mane");
      const tail = chosenPart("Tail");
      const horn = chosenPart("Horn", selections?.accentColour);
      const details = chosenPart("Body details", selections?.accentColour);
      artwork = `
        <path class="preview-cord" d="M290 74 C290 42 314 28 338 32"/><circle cx="324" cy="48" r="28" fill="none" stroke="#c9a653" stroke-width="12"/>
        <path class="preview-bead-shape" data-preview-part="Main Colour" fill="${mainHex}" d="M184 200 Q179 124 250 118 Q333 105 384 157 Q431 204 402 277 Q382 328 326 334 L322 399 L254 399 L246 337 Q177 315 166 257 Z"/>
        <path class="preview-bead-shape" data-preview-part="Ears" fill="${ears}" d="M211 144 L176 76 Q169 58 188 64 L250 122 Z"/><path class="preview-bead-shape" data-preview-part="Ears" fill="${ears}" d="M331 126 L373 72 Q385 58 392 79 L374 161 Z"/>
        <path class="preview-bead-shape" data-preview-part="Horn" fill="${horn}" d="M287 120 L310 34 L332 126 Z"/>
        <path class="preview-bead-shape" data-preview-part="Mane" fill="${mane}" d="M371 139 Q455 160 414 213 Q468 238 416 272 Q448 318 383 323 Q414 365 355 371 L324 326 Q370 272 354 211 Z"/>
        <path class="preview-bead-shape" data-preview-part="Tail" fill="${tail}" d="M176 273 Q91 246 76 307 Q64 352 124 363 Q86 404 150 419 Q204 425 226 350 Z"/>
        <g data-preview-part="Eyes" fill="${eyes}">${bead(240,210,12,15,eyes)}${bead(337,203,12,15,eyes)}</g>
        <g data-preview-part="Body details" fill="${details}">${bead(288,277,18,14,details)}${bead(261,365,15,13,details)}${bead(321,365,15,13,details)}</g>
        <path class="preview-highlight" d="M206 181 Q279 133 348 171"/>`;
    } else if (product?.previewRendererKind === "flower-construction") {
      const petals = chosenPart("Petals");
      const centre = chosenPart("Centre", selections?.accentColour);
      const stem = chosenPart("Stem", "Green");
      const leaves = chosenPart("Leaves", "Green");
      artwork = `
        <path class="preview-cord" d="M296 86 C296 52 319 36 344 36"/><circle cx="327" cy="54" r="29" fill="none" stroke="#c9a653" stroke-width="12"/>
        <g data-preview-part="Stem" fill="none" stroke="${stem}" stroke-width="34" stroke-linecap="round"><path d="M296 274 L296 426"/></g>
        <g data-preview-part="Leaves" fill="${leaves}"><ellipse class="preview-bead-shape" cx="244" cy="348" rx="57" ry="31" transform="rotate(26 244 348)"/><ellipse class="preview-bead-shape" cx="348" cy="373" rx="57" ry="31" transform="rotate(-26 348 373)"/></g>
        <g data-preview-part="Main Colour" fill="${mainHex}"><circle class="preview-bead-shape" cx="296" cy="206" r="119"/></g>
        <g data-preview-part="Petals" fill="${petals}">${bead(296,112,45,63,petals)}${bead(378,158,45,63,petals,'transform="rotate(52 378 158)"')}${bead(375,252,45,63,petals,'transform="rotate(126 375 252)"')}${bead(217,252,45,63,petals,'transform="rotate(-126 217 252)"')}${bead(214,158,45,63,petals,'transform="rotate(-52 214 158)"')}</g>
        <g data-preview-part="Centre" fill="${centre}">${bead(296,206,57,52,centre)}</g>
        <g data-preview-part="Accent Colour" fill="${accentHex}">${bead(276,196,10,9,accentHex)}${bead(316,196,10,9,accentHex)}${bead(296,224,10,9,accentHex)}</g>`;
    } else if (/lion|zebra/.test(value) && Array.isArray(product?.previewPattern) && product.previewPattern.length) {
      const points = product.previewPattern;
      const xs = points.map(point => point.x);
      const ys = points.map(point => point.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const spacing = Math.min(28, 310 / Math.max(1, maxX - minX), 300 / Math.max(1, maxY - minY));
      const width = (maxX - minX) * spacing;
      const height = (maxY - minY) * spacing;
      const startX = 296 - width / 2;
      const startY = 116 + (300 - height) / 2;
      const animalDetail = chosenPart("Body details", selections?.accentColour);
      const tokenColours = /zebra/.test(value)
        ? { a: mainHex, b: animalDetail }
        : { a: animalDetail, b: accentHex, c: mainHex, d: "#252125" };
      const animalBeads = points.map(point => bead(
        startX + (point.x - minX) * spacing,
        startY + (point.y - minY) * spacing,
        Math.max(7, spacing * .42),
        Math.max(6, spacing * .36),
        tokenColours[point.c] || mainHex,
        `data-preview-part="${point.c === "a" ? "Main Colour" : "Body details"}"`
      )).join("");
      artwork = `${attachmentArtwork()}<g aria-hidden="true">${animalBeads}</g>`;
    } else if (Array.isArray(product?.previewPattern) && product.previewPattern.length) {
      const points = product.previewPattern;
      const xs = points.map(point => point.x);
      const ys = points.map(point => point.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const spacing = Math.min(28, 320 / Math.max(1, maxX - minX), 300 / Math.max(1, maxY - minY));
      const width = (maxX - minX) * spacing;
      const height = (maxY - minY) * spacing;
      const startX = 296 - width / 2;
      const startY = 112 + (300 - height) / 2;
      const partColours = (selections?.partSelections || [])
        .filter(selection => !isNoColour(selection.colour))
        .map(selection => normalizeColour(selection.colour));
      const palette = [mainHex, ...partColours, accentHex];
      let letterIndex = 0;
      const designBeads = points.map(point => {
        const code = String(point.c || "a").charAt(0).toLowerCase();
        if (code === "n") {
          const letters = personalization || "NAME";
          return letterBead(
            startX + (point.x - minX) * spacing,
            startY + (point.y - minY) * spacing,
            Math.max(7, spacing * .42),
            Math.max(6, spacing * .36),
            letters.charAt(letterIndex++)
          );
        }
        const colourIndex = Math.max(0, code.charCodeAt(0) - 97);
        const fixedColour = product?.previewFixedColours?.[code];
        return bead(
          startX + (point.x - minX) * spacing,
          startY + (point.y - minY) * spacing,
          Math.max(7, spacing * .42),
          Math.max(6, spacing * .36),
          fixedColour ? normalizeColour(fixedColour) : (palette[colourIndex % palette.length] || mainHex),
          `data-preview-part="${code === "a" ? "Main Colour" : "Design details"}"`
        );
      }).join("");
      artwork = `${attachmentArtwork()}<g aria-hidden="true">${designBeads}</g>`;
    } else {
      renderReferencePreview(preview, product);
      return;
    }

    const patternHasLetterBeads = Array.isArray(product?.previewPattern)
      && product.previewPattern.some(point => String(point.c || "").toLowerCase() === "n");
    const label = personalization && product?.previewPersonalizationPlacement === "caption" && !patternHasLetterBeads
      ? `<text x="296" y="455" text-anchor="middle" fill="#3d2433" font-family="Inter,Arial,sans-serif" font-size="22" font-weight="800">${personalization.slice(0,18).replace(/[<>&]/g, "")}</text>`
      : "";
    const hardware = productUsesSelectableHardware(product)
      ? (renderOptions.hardware || currentHardwareValue(product))
      : "";
    if (hardware) {
      const hardwareHex = hardwareToneClass(hardware) === "silver" ? "#c7ccd4" : "#c9a653";
      artwork = artwork.replaceAll("#c9a653", hardwareHex);
    }
    const accessibleSelections = [
      `Main ${selections?.mainColour || "Purple"}`,
      ...(selections?.partSelections || []).filter(({ colour }) => !isNoColour(colour)).map(({ part, colour }) => `${part} ${colour}`),
      ...(isNoColour(selections?.accentColour) ? [] : [`Accent ${selections?.accentColour || "Gold"}`]),
      productUsesSelectableHardware(product)
        ? `Hardware ${hardware}`
        : `Construction ${product?.attachmentDescription || product?.productType || "product specific"}`
    ].join("; ");

    const accentCaption = isNoColour(selections?.accentColour) ? "" : ` · ${selections?.accentColour || "Gold"} accent`;
    const attachmentCaption = productUsesSelectableHardware(product)
      ? ` · ${hardware} hardware`
      : ` · ${product?.attachmentDescription || "product-specific construction"}`;
    preview.dataset.previewMode = "colour-responsive";
    preview.innerHTML = `<svg viewBox="0 0 592 480" role="img" aria-label="Dynamically recoloured ${product?.name || "treasure"} preview. ${accessibleSelections}" data-design="${product?.slug || "custom"}">${artwork}${label}</svg><p class="custom-preview-caption">Approximate finished ${product?.name || "treasure"} · ${selections?.mainColour || "Purple"} main${accentCaption}${attachmentCaption}</p>`;
  };

  const renderCustomIdeaNotice = (preview, selections) => {
    if (!preview) return;
    const requestedName = document.getElementById("homeProductName")?.value.trim() || "your custom idea";
    const colours = [selections?.mainColour, ...(selections?.partSelections || []).map(item => item.colour), selections?.accentColour]
      .filter(Boolean)
      .filter((colour) => !isNoColour(colour))
      .filter((colour, index, list) => list.indexOf(colour) === index)
      .join(", ");
    preview.className = "home-preview-beads finished-custom-preview custom-idea-notice";
    preview.removeAttribute("data-placeholder");
    preview.innerHTML = `<div class="custom-idea-notice-inner" role="status"><span class="custom-idea-notice-icon" aria-hidden="true">♡</span><strong>Your Custom Design ♡</strong><p>Your idea is one of a kind. After you submit your request, Gladlyn will review your design, colours and details before creating your handmade treasure.</p><small>${requestedName.replace(/[<>&]/g, "")} · Requested colours: ${colours || "Not selected"}</small></div>`;
  };

  const renderHomeTreasurePreview = () => {
    const preview = document.getElementById("homeTreasurePreview");
    if (!preview) return;
    const wallReference = document.getElementById("wallHangingReferenceCaption");
    if (wallReference) {
      const selected = isWallHangingPreviewSelected();
      const layout = wallReference.closest(".chapter-two-layout");
      const wasSelected = layout.classList.contains("is-wall-hanging-preview");
      wallReference.hidden = !selected;
      layout.classList.toggle("is-wall-hanging-preview", selected);
      document.getElementById("designerIntro").textContent = selected
        ? "Choose your bead colours, lettering, hanging finish and quantity. The preview updates as your idea takes shape."
        : "Choose a design, colours, hardware, and quantity. The preview updates as your idea begins to take shape.";
      if (selected || wasSelected) {
        const button = document.getElementById("homeTreasureButton");
        button.disabled = selected || button.form.dataset.submitting === "true";
      }
    }

    const product = getSelectedProduct();
    const design = product?.name || "Design unavailable";
    const colourSelections = syncDesignColourControls(product);
    const colourInput = document.getElementById("homeTreasureColours")?.value || "Purple, Cream, Gold";
    const hardware = currentHardwareValue(product);
    const quantity = document.getElementById("homeTreasureQuantity")?.value || "1";
    const personalization = getPersonalizationState();
    const requestedProductName = isCustomProduct(product) ? (document.getElementById("homeProductName")?.value.trim() || "") : "";
    const customDescription = document.getElementById("homeCustomDescription")?.value.trim() || "";
    const colours = parseColours(colourInput, product?.defaultColours);
    const readableColours = colourInput
      .split(",")
      .map(part => titleCase(part.trim()))
      .filter(Boolean)
      .length
      ? colourInput.split(",").map(part => titleCase(part.trim())).filter(Boolean).join(", ")
      : (product?.defaultColours || ["Custom colours"]).map(titleCase).join(", ");

    const previewTitle = document.getElementById("homeTreasurePreviewTitle");
    const selectedDesignSummary = document.getElementById("selectedDesignSummary");
    const previewSelectedDesign = document.getElementById("homeTreasurePreviewSelected");
    const previewMeta = document.getElementById("homeTreasurePreviewMeta");
    const previewDescription = document.getElementById("homeTreasurePreviewDescription");
    const previewPersonalization = document.getElementById("homeTreasurePreviewPersonalization");
    const customIdeaPreviewText = document.getElementById("homeCustomIdeaPreviewText");
    const productPersonalizationPreview = document.getElementById("homeProductPersonalizationPreview");
    const editorialShowcase = document.querySelector(".world-create .editorial-showcase");
    const customConceptCard = document.getElementById("homeCustomConceptCard");
    const customConceptIdea = document.getElementById("homeCustomConceptIdea");
    const customConceptColours = document.getElementById("homeCustomConceptColours");
    const customConceptProductName = document.getElementById("homeCustomConceptProductName");
    const customConceptHardware = document.getElementById("homeCustomConceptHardware");
    const customConceptPersonalization = document.getElementById("homeCustomConceptPersonalization");
    const customConceptQuantity = document.getElementById("homeCustomConceptQuantity");
    const customConceptExistingImage = document.getElementById("homeCustomConceptExistingImage");
    const customConceptVisual = document.getElementById("homeCustomConceptVisual");
    const customSelected = isCustomProduct(product);
    updateProductImages(product);
    const showcasePreview = document.getElementById("homeShowcaseDynamicPreview");
    const showcaseImage = document.getElementById("homeShowcaseProductImage");
    if (!product) {
      renderBeadPattern(preview, null, colours, colourSelections);
      renderBeadPattern(showcasePreview, null, colours, colourSelections);
    } else if (customSelected) {
      renderCustomIdeaNotice(preview, colourSelections);
      renderCustomIdeaNotice(showcasePreview, colourSelections);
    } else {
      renderBeadPattern(preview, product, colours, colourSelections);
      if (!isWallHangingProduct(product)) renderFinishedTreasurePicture(showcasePreview, product, colourSelections);
    }
    if (showcasePreview) showcasePreview.hidden = isWallHangingProduct(product);
    if (showcaseImage && !isWallHangingProduct(product)) showcaseImage.hidden = true;
    syncHardwarePreviewSample(product);
    renderPreviewSelectionLegend(colourSelections, product, hardware);

    if (editorialShowcase) editorialShowcase.classList.toggle("is-custom-idea", customSelected);
    if (customConceptCard) customConceptCard.hidden = !customSelected;
    if (customConceptIdea) {
      customConceptIdea.textContent = customDescription || "Start typing your custom idea to see it here.";
    }
    if (customConceptHardware) customConceptHardware.textContent = hardware || product?.attachmentDescription || "Owner confirmed";
    if (customConceptProductName) customConceptProductName.textContent = requestedProductName || "Not entered";
    if (customConceptPersonalization) {
      customConceptPersonalization.textContent = personalization.type !== "none" && personalization.text
        ? personalization.text
        : "None";
    }
    if (customConceptQuantity) customConceptQuantity.textContent = String(quantity || 1);
    const normalizeConceptName = value => String(value || "")
      .toLowerCase()
      .replace(/^the\s+/, "")
      .replace(/&/g, " and ")
      .replace(/\b(keychain|key chain|beaded|bead|product|design)\b/g, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    const conceptAliases = {
      "rocket ship": "rocket",
      spaceship: "rocket",
      spacecraft: "rocket",
      football: "soccer-ball",
      "soccer ball": "soccer-ball",
      gecko: "gecko",
      lizard: "gecko",
      butterfly: "butterfly",
      unicorn: "unicorn",
      lobster: "lobster"
    };
    const normalizedRequestedName = normalizeConceptName(requestedProductName);
    const aliasSlug = conceptAliases[normalizedRequestedName];
    const requestedTokens = normalizedRequestedName.split(" ").filter(token => token.length > 2);
    const eligibleConceptProducts = productCatalogue.filter(candidate => candidate.active !== false && candidate.slug !== "custom-idea");
    const exactExistingProduct = requestedProductName
      ? eligibleConceptProducts.find(candidate => (
          candidate.slug === aliasSlug ||
          normalizeConceptName(candidate.name) === normalizedRequestedName ||
          normalizeConceptName(candidate.slug) === normalizedRequestedName ||
          normalizedRequestedName === `my ${normalizeConceptName(candidate.name)}`
        ))
      : null;
    const matchedExistingProduct = exactExistingProduct || (requestedTokens.length
      ? eligibleConceptProducts
          .map(candidate => {
            const candidateText = `${normalizeConceptName(candidate.name)} ${normalizeConceptName(candidate.slug)}`;
            const score = requestedTokens.filter(token => candidateText.split(" ").includes(token)).length;
            return { candidate, score };
          })
          .filter(match => match.score === requestedTokens.length)
          .sort((a, b) => normalizeConceptName(a.candidate.name).length - normalizeConceptName(b.candidate.name).length)[0]?.candidate
      : null);
    const matchedExistingImage = matchedExistingProduct?.referenceImageUrl || matchedExistingProduct?.imageUrl || customReferenceImageDataUrl || "";
    if (customConceptExistingImage) {
      customConceptExistingImage.hidden = !matchedExistingImage;
      if (matchedExistingImage) {
        customConceptExistingImage.src = matchedExistingImage;
        customConceptExistingImage.alt = matchedExistingProduct
          ? `${matchedExistingProduct.name} — existing Forever Beaded product`
          : "Customer-provided reference for the custom concept";
      } else {
        customConceptExistingImage.removeAttribute("src");
      }
    }
    if (customConceptVisual) customConceptVisual.hidden = Boolean(matchedExistingImage);
    if (customConceptVisual && customSelected && !matchedExistingImage) {
      const context = customConceptVisual.getContext("2d");
      const size = customConceptVisual.width;
      const gradient = context.createLinearGradient(0, 0, size, size);
      gradient.addColorStop(0, "#fffaf2");
      gradient.addColorStop(1, "#f4e5ef");
      context.fillStyle = gradient;
      context.fillRect(0, 0, size, size);
      context.textAlign = "center";
      context.fillStyle = "#7e3d70";
      context.font = "700 40px Georgia, serif";
      context.fillText("Forever Beaded", size / 2, 92);
      context.fillStyle = "#41283d";
      context.font = "700 34px Inter, sans-serif";
      context.fillText("CUSTOM DESIGN REQUEST", size / 2, 165);
      context.font = "700 42px Georgia, serif";
      context.fillText(requestedProductName || "Product name required", size / 2, 255, 590);
      context.font = "500 25px Inter, sans-serif";
      context.fillText(`Colours: ${readableColours}`, size / 2, 350, 600);
      context.fillText(`Hardware: ${hardware}`, size / 2, 405, 600);
      context.fillText(`Personalization: ${personalization.text || "None"}`, size / 2, 460, 600);
      context.fillStyle = "#8a697f";
      context.font = "500 19px Inter, sans-serif";
      context.fillText("Concept Preview — final handmade product may vary slightly", size / 2, 620, 620);
    }
    if (false && customConceptVisual && customSelected && !matchedExistingImage) {
      const context = customConceptVisual.getContext("2d");
      const size = customConceptVisual.width;
      // The requested object drives the concept independently from optional name text.
      const colourList = colours.length ? colours : ["#8f6bb3", "#f4d7df", "#d9b56d"];
      const gradient = context.createLinearGradient(0, 0, size, size);
      gradient.addColorStop(0, "#fffaf2");
      gradient.addColorStop(1, "#f4e5ef");
      context.fillStyle = gradient;
      context.fillRect(0, 0, size, size);
      const metal = String(hardware).toLowerCase() === "silver" ? "#b9bec5" : "#d3a43e";
      context.strokeStyle = metal; context.lineWidth = 18;
      context.beginPath(); context.arc(size / 2, 104, 64, 0, Math.PI * 2); context.stroke();
      context.save(); context.translate(size / 2, 34); context.rotate(.18);
      context.strokeStyle = metal; context.lineWidth = 16;
      context.beginPath(); context.moveTo(0, 0); context.bezierCurveTo(42, -6, 48, 58, 5, 82); context.bezierCurveTo(-26, 98, -48, 58, -22, 28); context.closePath(); context.stroke();
      context.restore();
      const normalizedName = requestedProductName.toLowerCase();
      const conceptKind = /teddy|bear/.test(normalizedName)
        ? "teddy"
        : /lion/.test(normalizedName)
          ? "lion"
        : /butterfly/.test(normalizedName)
          ? "butterfly"
          : /flower|rose|daisy|sunflower/.test(normalizedName)
            ? "flower"
            : "custom";
      const rows = 11;
      const columns = 11;
      const beadRadius = 20;
      const startX = size / 2 - ((columns - 1) * 40) / 2;
      const startY = 190;
      const includeConceptBead = (row, column) => {
        const x = column - 5;
        const y = row;
        if (conceptKind === "teddy") {
          const ears = y <= 2 && (Math.abs(x) >= 3 && Math.abs(x) <= 4);
          const head = y <= 5 && ((x * x) / 18 + ((y - 3) * (y - 3)) / 10 <= 1);
          const body = y >= 5 && y <= 9 && Math.abs(x) <= (y < 7 ? 2 : 3);
          const arms = y >= 6 && y <= 8 && Math.abs(x) === 4;
          const legs = y >= 9 && Math.abs(x) >= 1 && Math.abs(x) <= 3;
          return ears || head || body || arms || legs;
        }
        if (conceptKind === "lion") {
          const mane = y <= 6 && ((x * x) / 22 + ((y - 3) * (y - 3)) / 13 <= 1);
          const face = y >= 1 && y <= 5 && Math.abs(x) <= 2;
          const body = y >= 6 && y <= 9 && Math.abs(x) <= 2;
          const legs = y >= 9 && Math.abs(x) >= 1 && Math.abs(x) <= 3;
          const tail = y >= 6 && y <= 9 && x === 4;
          return mane || face || body || legs || tail;
        }
        if (conceptKind === "butterfly") {
          const body = Math.abs(x) <= 0 && y >= 1 && y <= 10;
          const upperWings = y >= 2 && y <= 6 && Math.abs(x) >= 1 && Math.abs(x) <= (y < 5 ? 5 : 4);
          const lowerWings = y >= 6 && y <= 9 && Math.abs(x) >= 1 && Math.abs(x) <= (y < 8 ? 4 : 3);
          return body || upperWings || lowerWings;
        }
        if (conceptKind === "flower") {
          const petals = y <= 5 && ((x * x) + ((y - 3) * (y - 3)) <= 11) && !(Math.abs(x) <= 1 && Math.abs(y - 3) <= 1);
          const centre = Math.abs(x) <= 1 && Math.abs(y - 3) <= 1;
          const stem = y >= 5 && y <= 10 && x === 0;
          const leaves = (y === 7 || y === 8) && Math.abs(x) <= 2;
          return petals || centre || stem || leaves;
        }
        // A neutral sketched concept is used only until a recognizable template or
        // existing catalogue match is available; never render a random arrangement.
        return false;
      };
      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          if (!includeConceptBead(row, column)) continue;
          const x = startX + column * 40;
          const y = startY + row * 38;
          context.fillStyle = colourList[(row + column) % colourList.length];
          context.beginPath(); context.arc(x, y, beadRadius, 0, Math.PI * 2); context.fill();
          context.strokeStyle = "rgba(70,36,63,.22)"; context.lineWidth = 2; context.stroke();
          context.fillStyle = "rgba(255,255,255,.42)";
          context.beginPath(); context.arc(x - 7, y - 8, 6, 0, Math.PI * 2); context.fill();
        }
      }
      const drawFace = (eyeY, eyeSpacing, noseY) => {
        context.fillStyle = "#241b20";
        context.beginPath(); context.arc(size / 2 - eyeSpacing, eyeY, 9, 0, Math.PI * 2); context.fill();
        context.beginPath(); context.arc(size / 2 + eyeSpacing, eyeY, 9, 0, Math.PI * 2); context.fill();
        context.beginPath(); context.arc(size / 2, noseY, 12, 0, Math.PI * 2); context.fill();
        context.strokeStyle = "#241b20"; context.lineWidth = 5; context.lineCap = "round";
        context.beginPath(); context.moveTo(size / 2, noseY + 10); context.lineTo(size / 2, noseY + 25);
        context.moveTo(size / 2, noseY + 24); context.quadraticCurveTo(size / 2 - 15, noseY + 34, size / 2 - 25, noseY + 25);
        context.moveTo(size / 2, noseY + 24); context.quadraticCurveTo(size / 2 + 15, noseY + 34, size / 2 + 25, noseY + 25); context.stroke();
      };
      if (conceptKind === "teddy") drawFace(285, 48, 332);
      if (conceptKind === "lion") {
        context.fillStyle = colourList[1 % colourList.length];
        context.beginPath(); context.ellipse(size / 2, 315, 92, 82, 0, 0, Math.PI * 2); context.fill();
        drawFace(292, 35, 330);
      }
      if (conceptKind === "custom") {
        context.fillStyle = "#5d4058";
        context.font = "600 22px Inter, sans-serif";
        context.textAlign = "center";
        context.fillText("Add a reference image for an exact new concept", size / 2, 350, 520);
      }
      if (personalization.type !== "none" && personalization.text) {
        const label = personalization.text.slice(0, 14).toUpperCase();
        context.fillStyle = "rgba(255,255,255,.90)"; context.fillRect(size / 2 - 170, 458, 340, 55);
        context.fillStyle = "#41283d"; context.font = "700 25px Inter, sans-serif"; context.textAlign = "center"; context.fillText(label, size / 2, 494, 310);
      }
      context.fillStyle = "#7e3d70"; context.font = "700 34px Georgia, serif"; context.fillText("Forever Beaded", size / 2, 665);
      context.fillStyle = "#8a697f"; context.font = "500 16px Inter, sans-serif"; context.fillText("CONCEPT PREVIEW", size / 2, 691);
    }
    if (customConceptColours) {
      const colourLabels = String(colourInput || "")
        .split(",")
        .map(part => titleCase(part.trim()))
        .filter(Boolean);
      const labels = colourLabels.length ? colourLabels : ["Custom colours"];
      customConceptColours.replaceChildren(...labels.map((label, index) => {
        const swatch = document.createElement("span");
        swatch.className = "custom-concept-swatch";
        swatch.style.setProperty("--swatch", colours[index % colours.length] || "#8f8f8f");
        swatch.textContent = label;
        return swatch;
      }));
    }

    if (selectedDesignSummary) {
      selectedDesignSummary.textContent = `Selected Design: ${design}`;
    }
    if (previewSelectedDesign) {
      previewSelectedDesign.textContent = `Selected Design: ${design}`;
    }
    if (customIdeaPreviewText) {
      const showCustomIdeaText = isCustomProduct(product) && Boolean(customDescription);
      customIdeaPreviewText.hidden = !showCustomIdeaText;
      customIdeaPreviewText.textContent = showCustomIdeaText ? `Custom Idea: ${customDescription}` : "";
    }
    if (productPersonalizationPreview) {
      productPersonalizationPreview.textContent = `Product Name: ${isCustomProduct(product) ? (requestedProductName || "None") : design} · Personalization / Name: ${personalization.text || "None"}`;
    }

    if (previewTitle) {
      previewTitle.textContent = isCustomProduct(product)
        ? "Custom Design Request"
        : `${design} in ${readableColours}`;
    }

    if (previewMeta) {
      if (isWallHangingProduct(product)) {
        const count=Math.min(20,Math.max(1,Math.trunc(Number(quantity)||1)));
        previewMeta.textContent=`Quantity ${count} | Unit price: CA${formatCents(product.basePrice)} | Design total: CA${formatCents(product.basePrice*count)}`;
      } else if (isCustomProduct(product)) {
        const price = product ? ` Starting at ${formatCents(product.basePrice)}.` : "";
        const personalizationSentence = personalization.phrase === "no personalization"
            ? "No personalization"
            : `${personalization.phrase}${/[.!?]$/.test(personalization.phrase) ? "" : "."}`;
        previewMeta.textContent = `${personalizationSentence}${price}`;
      } else {
        const price = product ? ` Starting at ${formatCents(product.basePrice)}.` : "";
        const personalizationSentence = `${personalization.phrase}${/[.!?]$/.test(personalization.phrase) ? "" : "."}`;
        const construction = productUsesSelectableHardware(product)
          ? `${hardware} hardware`
          : (product?.attachmentDescription || "Product-specific construction");
        previewMeta.textContent = `${construction}, quantity ${quantity || 1}, ${personalizationSentence}${price}`;
      }
    }

    if (previewPersonalization) {
      if (personalization.type === "none" || !personalization.text) {
        previewPersonalization.textContent = "";
        previewPersonalization.hidden = true;
      } else {
        previewPersonalization.textContent = personalization.text;
        previewPersonalization.hidden = false;
      }
    }

    if (previewDescription) {
      if (isWallHangingProduct(product)) {
        const lines=wallHanging.lettering(personalization.text);
        previewDescription.textContent=(lines
          ? `Bead lettering: ${lines.join(" / ")}`
          : "Lettering does not fit: use up to nine letters or spaces per line, separated by /.")+
          `\nHanging finish: ${product.attachmentDescription}`;
        previewDescription.hidden=false;
      } else if (isCustomProduct(product)) {
        previewDescription.textContent = [
          "Idea:",
          customDescription || "Start typing your custom idea...",
          "",
          "Product Name:",
          requestedProductName || "None",
          "",
          "Colours:",
          readableColours,
          "",
          "Hardware:",
          hardware,
          "",
          "Quantity:",
          String(quantity || 1),
          "",
          "Personalization / Name:",
          personalization.text || "None"
        ].join("\n");
        previewDescription.hidden = false;
      } else {
        previewDescription.textContent = [
          `Selected design: ${design}`,
          `Product Name: ${design}`,
          product?.customerPreviewMode === "reference"
            ? "Preview: Design reference — your selected colours are listed below."
            : "Preview: Approximate colour-responsive rendering.",
          `Selected colours: ${readableColours}`,
          ...(productUsesSelectableHardware(product)
            ? [`Hardware: ${hardware}`]
            : [`Construction: ${product?.attachmentDescription || "Product-specific construction"}`]),
          `Quantity: ${String(quantity || 1)}`,
          `Personalization / Name: ${personalization.text || "None"}`,
          ...(product?.previewNote ? [product.previewNote] : [])
        ].join("\n");
        previewDescription.hidden = false;
      }
    }
  };

  const getOrderApiBaseUrl = () => {
    const configured = window.FOREVER_BEADED_API_BASE_URL || "http://127.0.0.1:3000";
    return configured.replace(/^http:\/\/localhost:3000\/?$/i, "http://127.0.0.1:3000");
  };

  const formatCents = (cents, currency = "CAD") => {
    const amount = Number(cents || 0) / 100;
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency
    }).format(amount);
  };

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);

  const checkoutTrace = (step, details = {}) => {
    console.info(`[checkout] ${step}`, details);
  };

  const provinceAliases = {
    ALBERTA: "AB",
    "BRITISH COLUMBIA": "BC",
    MANITOBA: "MB",
    "NEW BRUNSWICK": "NB",
    "NEWFOUNDLAND AND LABRADOR": "NL",
    "NOVA SCOTIA": "NS",
    "NORTHWEST TERRITORIES": "NT",
    NUNAVUT: "NU",
    ONTARIO: "ON",
    "PRINCE EDWARD ISLAND": "PE",
    QUEBEC: "QC",
    SASKATCHEWAN: "SK",
    YUKON: "YT"
  };

  const postalProvincePrefixes = {
    A: "NL",
    B: "NS",
    C: "PE",
    E: "NB",
    G: "QC",
    H: "QC",
    J: "QC",
    K: "ON",
    L: "ON",
    M: "ON",
    N: "ON",
    P: "ON",
    R: "MB",
    S: "SK",
    T: "AB",
    V: "BC",
    X: "NT",
    Y: "YT"
  };

  let pendingConfirmedAddress = null;
  let pendingOrderForm = null;
  let addressReturnFocus = null;
  let previousBodyOverflow = "";
  let addressConfirmed = false;
  let activeTreasureOrder = null;
  const CART_STORAGE_KEY = "foreverBeadedCart";
  const CART_CHECKOUT_FLAG_KEY = "foreverBeadedCartCheckout";

  const toTitleCase = (value) => value
    .toLowerCase()
    .replace(/\b([a-z])/g, (match) => match.toUpperCase())
    .replace(/\b(PO|P\.O)\b/gi, "PO");

  const normalizeWhitespace = (value) => String(value || "").replace(/\s+/g, " ").trim();

  const normalizeProvince = (value) => {
    const cleaned = normalizeWhitespace(value).replace(/\./g, "").toUpperCase();
    return provinceAliases[cleaned] || cleaned;
  };

  const normalizeCanadianPostalCode = (value) => {
    const compact = normalizeWhitespace(value).toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!/^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]\d[ABCEGHJ-NPRSTV-Z]\d$/.test(compact)) return "";
    return `${compact.slice(0, 3)} ${compact.slice(3)}`;
  };

  const looksPlaceholder = (value) => /\b(test|sample|placeholder|unknown|none|n\/a|asdf|qwerty|123 main|fake)\b/i.test(value);
  const malformedPunctuation = (value) => {
    const punctuation = (value.match(/[!@#$%^*_+=<>?{}[\]|\\]/g) || []).length;
    return punctuation > 2 || /([,.;:])\1{2,}/.test(value);
  };

  const getAddressAsEntered = () => ({
    street: document.getElementById("homeShippingAddress")?.value || "",
    city: document.getElementById("homeCity")?.value || "",
    province: document.getElementById("homeProvince")?.value || "",
    postalCode: document.getElementById("homePostalCode")?.value || "",
    country: document.getElementById("homeCountry")?.value || ""
  });

  const validateAndNormalizeAddress = () => {
    const entered = getAddressAsEntered();
    const street = normalizeWhitespace(entered.street);
    const city = normalizeWhitespace(entered.city);
    const province = normalizeProvince(entered.province);
    const postalCode = normalizeCanadianPostalCode(entered.postalCode);
    const country = normalizeWhitespace(entered.country || "Canada");
    const errors = [];

    if (!street) errors.push("Please enter a street address.");
    if (street && !/\d/.test(street)) errors.push("Please include a street number.");
    if (street && !/[A-Za-z]{2,}/.test(street.replace(/\d+/g, ""))) errors.push("Please include a street name.");
    if (!city) errors.push("Please enter a city.");
    if (!province) errors.push("Please enter a province.");
    if (province && !Object.values(provinceAliases).includes(province)) errors.push("Please use a valid Canadian province or territory.");
    if (!postalCode) errors.push("Please enter a valid Canadian postal code, like A1A 1A1.");
    if (country && !/^canada$/i.test(country)) errors.push("This checkout currently validates Canadian shipping addresses only.");
    [street, city, province, entered.postalCode, country].forEach((value) => {
      if (looksPlaceholder(value)) errors.push("Please replace placeholder address text with your real shipping address.");
      if (malformedPunctuation(value)) errors.push("Please remove unusual punctuation from the shipping address.");
    });

    const postalProvince = postalProvincePrefixes[postalCode.charAt(0)];
    if (postalProvince && province && postalProvince !== province) {
      errors.push(`The postal code appears to belong to ${postalProvince}, but the province is ${province}.`);
    }

    const normalized = {
      street: toTitleCase(street),
      city: toTitleCase(city),
      province,
      postalCode,
      country: "Canada"
    };
    const normalizedAddress = `${normalized.street}\n${normalized.city}, ${normalized.province} ${normalized.postalCode}\n${normalized.country}`;
    const addressAsEntered = `${normalizeWhitespace(entered.street)}\n${normalizeWhitespace(entered.city)}, ${normalizeWhitespace(entered.province)} ${normalizeWhitespace(entered.postalCode)}\n${normalizeWhitespace(entered.country || "Canada")}`;

    return {
      valid: errors.length === 0,
      errors: [...new Set(errors)],
      entered,
      normalized,
      normalizedAddress,
      addressAsEntered
    };
  };

  const setOrderStatus = (message, isError = false) => {
    const status = document.getElementById("homeOrderStatus");
    if (!status) return;
    status.textContent = message;
    status.dataset.state = isError ? "error" : "ok";
  };

  const clearOrderStatus = () => {
    const status = document.getElementById("homeOrderStatus");
    if (!status) return;
    status.textContent = "";
    delete status.dataset.state;
  };

  const applySuccessOverlayStyles = (overlay) => {
    Object.assign(overlay.style, {
      position: "fixed",
      inset: "0",
      zIndex: "999999",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      background: "rgba(20, 10, 24, 0.92)",
      boxSizing: "border-box"
    });
  };

  const applySuccessPanelStyles = (panel) => {
    Object.assign(panel.style, {
      position: "relative",
      zIndex: "1000000",
      display: "block",
      opacity: "1",
      visibility: "visible",
      transform: "none",
      width: "min(720px, 92vw)",
      maxHeight: "88vh",
      overflowY: "auto",
      padding: "32px",
      background: "#301937",
      color: "#fff",
      border: "2px solid #d4af37",
      borderRadius: "20px",
      boxShadow: "0 24px 80px rgba(0, 0, 0, 0.45)",
      boxSizing: "border-box",
      margin: "auto"
    });
  };

  const applySuccessCelebrationLayerStyles = (layer) => {
    Object.assign(layer.style, {
      position: "absolute",
      inset: "0",
      zIndex: "2",
      pointerEvents: "none",
      overflow: "hidden"
    });
  };

  const ensureSuccessCelebrationStyles = () => {
    if (document.getElementById("successCelebrationStyles")) return;
    const style = document.createElement("style");
    style.id = "successCelebrationStyles";
    style.textContent = `
      .success-celebration-layer,
      .success-confetti-layer,
      .success-butterfly-layer {
        pointer-events: none;
      }

      .success-small-business-line {
        animation: successLineGlow 3.8s ease both;
      }

      .success-storybook-line {
        animation: successStoryReveal 4.2s ease .45s both;
      }

      .success-confetti-piece,
      .success-bead-particle,
      .success-butterfly {
        position: absolute;
        pointer-events: none;
        will-change: transform, opacity;
      }

      .success-confetti-piece {
        width: 7px;
        height: 14px;
        border-radius: 999px;
        background: linear-gradient(180deg, #fff1a6, #d4af37 58%, #8d6d1f);
        box-shadow: 0 0 12px rgba(212, 175, 55, .5);
        opacity: 0;
        animation: successConfettiFall var(--duration, 3.9s) ease-out var(--delay, 0s) forwards;
      }

      .success-bead-particle {
        width: var(--size, 8px);
        height: var(--size, 8px);
        border-radius: 999px;
        background: radial-gradient(circle at 35% 30%, #fff8cf, #d4af37 52%, #6f4a18 100%);
        box-shadow: 0 0 14px rgba(212, 175, 55, .6);
        opacity: 0;
        animation: successBeadFloat var(--duration, 4.2s) ease-in-out var(--delay, 0s) forwards;
      }

      .success-butterfly {
        width: var(--size, 74px);
        height: auto;
        filter: sepia(.08) saturate(1.06) contrast(.9) brightness(1.18) drop-shadow(0 8px 14px rgba(54,32,18,.18));
        opacity: 0;
        animation: successButterflyDrift var(--duration, 4.6s) cubic-bezier(.32,.02,.22,1) var(--delay, 0s) forwards;
      }

      @keyframes successLineGlow {
        0% { opacity: 0; transform: translateY(-6px); text-shadow: none; }
        28% { opacity: 1; transform: translateY(0); text-shadow: 0 0 18px rgba(212,175,55,.45); }
        100% { opacity: 1; transform: translateY(0); text-shadow: 0 0 10px rgba(212,175,55,.22); }
      }

      @keyframes successStoryReveal {
        0% { opacity: 0; transform: translateY(8px); }
        100% { opacity: 1; transform: translateY(0); }
      }

      @keyframes successConfettiFall {
        0% { opacity: 0; transform: translate3d(var(--x, 50vw), -12vh, 0) rotate(0deg); }
        12% { opacity: .9; }
        76% { opacity: .86; }
        100% { opacity: 0; transform: translate3d(calc(var(--x, 50vw) + var(--drift, 0px)), 108vh, 0) rotate(var(--spin, 220deg)); }
      }

      @keyframes successBeadFloat {
        0% { opacity: 0; transform: translate3d(var(--x, 50vw), 94vh, 0) scale(.7); }
        16% { opacity: .85; }
        76% { opacity: .78; }
        100% { opacity: 0; transform: translate3d(calc(var(--x, 50vw) + var(--drift, 0px)), 20vh, 0) scale(1.04); }
      }

      @keyframes successButterflyDrift {
        0% { opacity: 0; transform: translate3d(var(--start-x, -12vw), var(--start-y, 72vh), 0) rotate(var(--start-rotate, -10deg)) scale(.82); }
        16% { opacity: .92; }
        68% { opacity: .92; }
        100% { opacity: 0; transform: translate3d(var(--end-x, 112vw), var(--end-y, 26vh), 0) rotate(var(--end-rotate, 12deg)) scale(1); }
      }

      @media (prefers-reduced-motion: reduce) {
        .success-small-business-line,
        .success-storybook-line,
        .success-confetti-piece,
        .success-bead-particle,
        .success-butterfly {
          animation: none !important;
        }
      }
    `;
    document.head.append(style);
  };

  const isSuccessPanelVisible = () => {
    const panel = document.getElementById("successPanel");
    if (!panel) return false;
    const styles = window.getComputedStyle(panel);
    const rect = panel.getBoundingClientRect();
    console.info("Success panel computed CSS:", {
      display: styles.display,
      visibility: styles.visibility,
      opacity: styles.opacity,
      transform: styles.transform,
      position: styles.position,
      zIndex: styles.zIndex,
      width: rect.width,
      height: rect.height
    });
    return styles.display !== "none"
      && styles.visibility !== "hidden"
      && Number(styles.opacity) > 0
      && rect.width > 0
      && rect.height > 0;
  };

  const createSuccessOverlay = () => {
    checkoutTrace("Creating success modal");
    document.getElementById("successOverlay")?.remove();
    const overlay = document.createElement("div");
    overlay.id = "successOverlay";
    overlay.setAttribute("role", "presentation");
    applySuccessOverlayStyles(overlay);

    const celebrationLayer = document.createElement("div");
    celebrationLayer.className = "success-celebration-layer";
    celebrationLayer.setAttribute("aria-hidden", "true");
    applySuccessCelebrationLayerStyles(celebrationLayer);

    const confettiLayer = document.createElement("div");
    confettiLayer.className = "success-confetti-layer";
    confettiLayer.setAttribute("aria-hidden", "true");
    applySuccessCelebrationLayerStyles(confettiLayer);

    const butterflyLayer = document.createElement("div");
    butterflyLayer.className = "success-butterfly-layer";
    butterflyLayer.setAttribute("aria-hidden", "true");
    applySuccessCelebrationLayerStyles(butterflyLayer);

    const panel = document.createElement("section");
    panel.id = "successPanel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "orderSuccessTitle");
    panel.tabIndex = -1;
    applySuccessPanelStyles(panel);

    overlay.append(celebrationLayer, confettiLayer, butterflyLayer);
    overlay.append(panel);
    document.body.append(overlay);
    return { overlay, panel, celebrationLayer, confettiLayer, butterflyLayer };
  };

  const playSuccessCelebration = (overlay) => {
    if (!overlay || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const panel = overlay.querySelector("#successPanel");
    if (!panel || !isSuccessPanelVisible()) return;
    ensureSuccessCelebrationStyles();

    const celebrationLayer = overlay.querySelector(".success-celebration-layer");
    const confettiLayer = overlay.querySelector(".success-confetti-layer");
    const butterflyLayer = overlay.querySelector(".success-butterfly-layer");
    if (!celebrationLayer || !confettiLayer || !butterflyLayer) return;

    const confettiCount = window.innerWidth < 700 ? 18 : 32;
    const beadCount = window.innerWidth < 700 ? 10 : 18;
    const butterflyCount = window.innerWidth < 700 ? 3 : 4;

    for (let index = 0; index < confettiCount; index += 1) {
      const piece = document.createElement("span");
      piece.className = "success-confetti-piece";
      piece.style.setProperty("--x", `${8 + Math.random() * 84}vw`);
      piece.style.setProperty("--drift", `${Math.round(-70 + Math.random() * 140)}px`);
      piece.style.setProperty("--spin", `${Math.round(160 + Math.random() * 340)}deg`);
      piece.style.setProperty("--delay", `${(Math.random() * .75).toFixed(2)}s`);
      piece.style.setProperty("--duration", `${(3.1 + Math.random() * 1.4).toFixed(2)}s`);
      confettiLayer.append(piece);
    }

    for (let index = 0; index < beadCount; index += 1) {
      const bead = document.createElement("span");
      bead.className = "success-bead-particle";
      bead.style.setProperty("--x", `${10 + Math.random() * 80}vw`);
      bead.style.setProperty("--drift", `${Math.round(-48 + Math.random() * 96)}px`);
      bead.style.setProperty("--size", `${Math.round(5 + Math.random() * 7)}px`);
      bead.style.setProperty("--delay", `${(.18 + Math.random() * .85).toFixed(2)}s`);
      bead.style.setProperty("--duration", `${(3.3 + Math.random() * 1.2).toFixed(2)}s`);
      celebrationLayer.append(bead);
    }

    for (let index = 0; index < butterflyCount; index += 1) {
      const butterfly = document.createElement("img");
      butterfly.className = "success-butterfly";
      butterfly.src = "images/monarch-cover-realistic.png";
      butterfly.alt = "";
      butterfly.decoding = "async";
      butterfly.draggable = false;
      const fromLeft = index % 2 === 0;
      butterfly.style.setProperty("--size", `${window.innerWidth < 700 ? 48 + index * 4 : 62 + index * 8}px`);
      butterfly.style.setProperty("--start-x", fromLeft ? "-12vw" : "112vw");
      butterfly.style.setProperty("--end-x", fromLeft ? "112vw" : "-12vw");
      butterfly.style.setProperty("--start-y", `${28 + Math.random() * 48}vh`);
      butterfly.style.setProperty("--end-y", `${18 + Math.random() * 58}vh`);
      butterfly.style.setProperty("--start-rotate", fromLeft ? "-12deg" : "14deg");
      butterfly.style.setProperty("--end-rotate", fromLeft ? "13deg" : "-12deg");
      butterfly.style.setProperty("--delay", `${(.15 + index * .32).toFixed(2)}s`);
      butterfly.style.setProperty("--duration", `${(3.6 + Math.random() * .9).toFixed(2)}s`);
      butterflyLayer.append(butterfly);
    }

    window.setTimeout(() => {
      celebrationLayer.replaceChildren();
      confettiLayer.replaceChildren();
      butterflyLayer.replaceChildren();
    }, 5200);
  };

  const showOrderSuccessScreen = (data) => {
    checkoutTrace("Showing success modal", {
      orderNumber: data.orderNumber || data.orderId || "",
      total: data.total,
      emailSent: data.emailSent === true
    });
    const orderNumber = data.orderNumber || data.orderId || "";
    const etransferEmail = data.etransferEmail || "foreverbeaded1@gmail.com";
    const total = formatCents(data.total, data.currency);
    const customerName = document.getElementById("homeCustomerName")?.value.trim() || "";
    const orderItems = Array.isArray(data.items) ? data.items : [];
    const itemSummaryHtml = orderItems.length ? `
      <div style="margin:18px 0;padding:14px;border:1px solid rgba(212,175,55,.45);border-radius:14px;background:rgba(255,255,255,.06);">
        <h3 style="margin:0 0 10px;color:#d4af37;font-family:'Cormorant Garamond',Georgia,serif;font-size:1.55rem;">Treasures in This Order</h3>
        <ol style="margin:0;padding-left:22px;color:#f8ead0;line-height:1.55;">
          ${orderItems.map((item) => {
            const design = escapeHtml(item.productName || item.design || "Treasure");
            const colours = escapeHtml(item.colours || "Custom colours");
            const hardware = item.hardware ? `; Hardware: ${escapeHtml(item.hardware)}` : "";
            const quantity = Number(item.quantity || 1);
            const personalization = item.personalizationType && item.personalizationType !== "none"
              ? `${escapeHtml(item.personalizationType)}: ${escapeHtml(item.personalizationText || "")}`
              : "No personalization";
            const lineTotal = formatCents(item.lineTotalCents || item.unitPriceCents || 0, data.currency);
            const unitPrice = quantity > 1 && item.unitPriceCents ? ` <span style="opacity:.82;">(${formatCents(item.unitPriceCents, data.currency)} each)</span>` : "";
            const requestedProductName = escapeHtml(item.requestedProductName || "None");
            return `<li style="margin:0 0 10px;"><strong style="color:#fff;">${design}</strong> — ${lineTotal}${unitPrice}<br><span style="font-size:.92rem;">Product Name: ${requestedProductName}; Colours: ${colours}${hardware}; Quantity: ${quantity}; ${personalization}</span></li>`;
          }).join("")}
        </ol>
      </div>
    ` : "";
    const paymentItemLines = orderItems.length
      ? orderItems.map((item, index) => {
        const design = item.productName || item.design || "Treasure";
        const quantity = Number(item.quantity || 1);
        const lineTotal = formatCents(item.lineTotalCents || item.unitPriceCents || 0, data.currency);
        const personalization = item.personalizationType && item.personalizationType !== "none"
          ? `${item.personalizationType}: ${item.personalizationText || ""}`
          : "No personalization";
        return [
          `${index + 1}. ${design} — ${lineTotal}`,
          `   Product Name: ${item.requestedProductName || "None"}`,
          `   Colours: ${item.colours || ""}`,
          ...(item.hardware ? [`   Hardware: ${item.hardware}`] : []),
          `   Quantity: ${quantity}`,
          `   Personalization: ${personalization}`
        ].join("\n");
      }).join("\n\n")
      : "Order item details are listed in the Forever Beaded order record.";
    const paymentDraftBuilder = window.FOREVER_BEADED_PAYMENT_EMAIL?.buildPaymentConfirmationDraft;
    const paymentDraft = typeof paymentDraftBuilder === "function"
      ? paymentDraftBuilder({
          recipient: etransferEmail,
          orderNumber,
          customerName,
          totalCents: data.total,
          currency: data.currency,
          items: orderItems,
          referenceImageSupplied: data.referenceImageSupplied === true
        })
      : (() => {
          const subject = `Forever Beaded Payment Confirmation — ${orderNumber}`;
          const body = [
            "Hi Forever Beaded,",
            "",
            "I am reporting that I sent an Interac e-Transfer payment for this order.",
            "",
            `Customer name: ${customerName || "Not provided"}`,
            `Forever Beaded order number: ${orderNumber}`,
            `Order total: ${total}`,
            "",
            "Purchased products:",
            paymentItemLines,
            "",
            "Thank you."
          ].join("\r\n");
          const mailtoUrl = `mailto:${encodeURI(etransferEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
          return { recipient: etransferEmail, subject, body, mailtoUrl, isLongMailto: mailtoUrl.length > 1800 };
        })();
    const { overlay, panel } = createSuccessOverlay();

    panel.innerHTML = `
      <p style="margin:0 0 10px;color:#d4af37;font-size:0.78rem;font-weight:900;letter-spacing:0.14em;text-transform:uppercase;">Thank You for Supporting a Small Business</p>
      <p class="success-small-business-line" style="margin:0 0 12px;color:#f8ead0;font-size:.95rem;font-weight:700;">Thank you for supporting a small business.</p>
      <h2 id="orderSuccessTitle" tabindex="-1" style="margin:0 0 16px;color:#fff;font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(2rem,5vw,3.5rem);line-height:1;">Your Treasure Journey Begins</h2>
      <p style="margin:0 0 18px;line-height:1.6;color:#f8ead0;">Thank you for your order! Your handmade treasure has been received successfully.</p>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:18px 0;">
        <div style="padding:14px;border:1px solid rgba(212,175,55,.65);border-radius:12px;background:rgba(255,255,255,.08);">
          <span style="display:block;color:#d4af37;font-size:.75rem;font-weight:800;text-transform:uppercase;letter-spacing:.1em;">Order Number</span>
          <strong id="orderSuccessNumber" style="display:block;margin-top:6px;color:#fff;font-size:1.35rem;overflow-wrap:anywhere;">${orderNumber}</strong>
        </div>
        <div style="padding:14px;border:1px solid rgba(212,175,55,.65);border-radius:12px;background:rgba(255,255,255,.08);">
          <span style="display:block;color:#d4af37;font-size:.75rem;font-weight:800;text-transform:uppercase;letter-spacing:.1em;">Order Total</span>
          <strong id="orderSuccessTotal" style="display:block;margin-top:6px;color:#fff;font-size:1.35rem;">${total}</strong>
        </div>
      </div>
      ${itemSummaryHtml}
      ${data.referenceImageSupplied === true ? '<p style="margin:12px 0;color:#f8ead0;">Custom reference photo: securely attached to this order.</p>' : ''}
      ${data.referenceImageUploadFailed === true ? '<p style="margin:12px 0;color:#fff5df;">Your order was received, but the reference photo could not be attached. Please contact Forever Beaded and mention your order number.</p>' : ''}
      <div style="margin:18px 0;padding-top:18px;border-top:1px solid rgba(212,175,55,.45);">
        <h3 style="margin:0 0 10px;color:#d4af37;font-family:'Cormorant Garamond',Georgia,serif;font-size:1.8rem;">Next Chapter</h3>
        <p style="margin:0 0 8px;line-height:1.55;color:#f8ead0;">Please send your Interac e-Transfer to:</p>
        <strong id="orderSuccessEmail" style="display:block;margin:8px 0 12px;padding:10px 12px;border-radius:10px;background:rgba(212,175,55,.16);color:#fff;font-size:1.25rem;overflow-wrap:anywhere;">${etransferEmail}</strong>
        <p style="margin:0 0 8px;line-height:1.55;color:#f8ead0;">Include your Order Number in the e-Transfer message so the payment can be matched correctly.</p>
        <p style="margin:0;line-height:1.55;color:#f8ead0;">We'll begin creating your handmade treasure once payment has been received and verified.</p>
      </div>
      <p class="success-storybook-line" style="margin:18px 0 0;color:#f8ead0;font-family:'Cormorant Garamond',Georgia,serif;font-size:1.25rem;line-height:1.35;font-style:italic;">Every treasured piece begins with a story...<br>Thank you for becoming part of ours.</p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:22px;">
        <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start;">
          <button id="addAnotherTreasure" type="button" style="min-height:48px;padding:0 18px;border:0;border-radius:999px;background:#d4af37;color:#1f1026;font-weight:900;cursor:pointer;">Add a Friend for My Treasure</button>
          <span style="color:#f8ead0;font-size:.88rem;line-height:1.35;">Because every gecko, butterfly, and little treasure deserves a friend.</span>
        </div>
        <div class="payment-email-primary-action">
          <a id="openPaymentConfirmationEmail" class="payment-email-open-button" href="${escapeHtml(paymentDraft.mailtoUrl)}">Open Payment Confirmation Email</a>
          <p>Your email app will open with your order details. Please review the message and press Send.</p>
        </div>
        <a href="index.html" style="min-height:48px;display:inline-flex;align-items:center;justify-content:center;padding:0 18px;border:1px solid rgba(212,175,55,.75);border-radius:999px;color:#fff;text-decoration:none;font-weight:900;">Return to the Storybook</a>
      </div>
      <section class="payment-email-fallback" aria-labelledby="paymentEmailFallbackTitle">
        <h3 id="paymentEmailFallbackTitle">Can't open your email app?</h3>
        <p>Copy the details below and send them using your preferred email service.</p>
        ${paymentDraft.isLongMailto ? '<p class="payment-email-length-warning">This order has a long email message. Some browsers or email apps may not open long email links, so the complete copyable details are provided below.</p>' : ''}
        <div class="payment-email-copy-row">
          <label for="paymentEmailRecipient">Email recipient</label>
          <input id="paymentEmailRecipient" type="text" readonly value="${escapeHtml(paymentDraft.recipient)}">
          <button id="copyPaymentEmailRecipient" type="button">Copy recipient</button>
        </div>
        <div class="payment-email-copy-row">
          <label for="paymentEmailSubject">Subject</label>
          <input id="paymentEmailSubject" type="text" readonly value="${escapeHtml(paymentDraft.subject)}">
          <button id="copyPaymentEmailSubject" type="button">Copy subject</button>
        </div>
        <div class="payment-email-copy-row payment-email-message-row">
          <label for="paymentEmailMessage">Full payment-confirmation message</label>
          <textarea id="paymentEmailMessage" readonly rows="12">${escapeHtml(paymentDraft.body)}</textarea>
          <button id="copyPaymentEmailMessage" type="button">Copy full message</button>
        </div>
        <a id="openDefaultPaymentEmail" class="payment-email-open-button is-secondary" href="${escapeHtml(paymentDraft.mailtoUrl)}">Open Email App</a>
        <p id="paymentConfirmationStatus" class="payment-email-status" role="status" aria-live="polite"></p>
      </section>
    `;

    clearOrderStatus();
    document.getElementById("orderSuccessTitle")?.focus({ preventScroll: true });
    const successPanelVisible = isSuccessPanelVisible();
    checkoutTrace("Success modal visibility checked", { visible: successPanelVisible });
    if (successPanelVisible) {
      window.requestAnimationFrame(() => playSuccessCelebration(overlay));
    }
    const copyPaymentText = async (value) => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
        await navigator.clipboard.writeText(value);
        return true;
      } catch (clipboardError) {
        const temporary = document.createElement("textarea");
        temporary.value = value;
        temporary.setAttribute("readonly", "");
        temporary.style.position = "fixed";
        temporary.style.opacity = "0";
        document.body.append(temporary);
        temporary.select();
        let copied = false;
        try {
          copied = document.execCommand("copy");
        } catch (legacyClipboardError) {
          copied = false;
        }
        temporary.remove();
        return copied;
      }
    };
    const paymentCopyActions = [
      ["copyPaymentEmailRecipient", paymentDraft.recipient, "Recipient copied."],
      ["copyPaymentEmailSubject", paymentDraft.subject, "Subject copied."],
      ["copyPaymentEmailMessage", paymentDraft.body, "Full payment-confirmation message copied."]
    ];
    paymentCopyActions.forEach(([buttonId, value, successMessage]) => {
      document.getElementById(buttonId)?.addEventListener("click", async () => {
        const status = document.getElementById("paymentConfirmationStatus");
        const copied = await copyPaymentText(value);
        if (status) {
          status.textContent = copied
            ? `${successMessage} Review it in your preferred email service and press Send.`
            : "Copy is unavailable in this browser. Select the text above and copy it manually.";
        }
      });
    });
    document.getElementById("addAnotherTreasure")?.addEventListener("click", () => {
      const form = document.getElementById("homeDesignBuilder");
      if (form) form.dataset.submitting = "false";
      pendingConfirmedAddress = null;
      addressConfirmed = false;
      hideAddressReview();
      hideOrderSuccessScreen();
      clearOrderStatus();
      const personalizationEnabled = document.getElementById("homePersonalizationEnabled");
      const personalizationKind = document.getElementById("homePersonalizationKind");
      const personalizationText = document.getElementById("homePersonalizationText");
      const productName = document.getElementById("homeProductName");
      const design = document.getElementById("homeTreasureDesign");
      const colours = document.getElementById("homeTreasureColours");
      const hardware = document.getElementById("homeTreasureHardware");
      const quantity = document.getElementById("homeTreasureQuantity");
      const customDescription = document.getElementById("homeCustomDescription");

      if (personalizationEnabled) personalizationEnabled.value = "no";
      if (personalizationKind) personalizationKind.value = "name";
      if (personalizationText) personalizationText.value = "";
      if (productName) productName.value = "";
      if (design) design.value = fallbackProduct?.slug || productCatalogue[0]?.slug || "";
      if (colours) colours.value = "Purple, Cream, Gold";
      if (hardware) hardware.value = "Silver";
      if (quantity) quantity.value = "1";
      if (customDescription) {
        customDescription.value = "";
        customDescription.setCustomValidity("");
      }

      const button = document.getElementById("homeTreasureButton");
      if (button) {
        button.disabled = false;
        button.textContent = "Create My Treasure";
      }
      syncCustomDescriptionField();
      syncPersonalizationField();
      renderHomeTreasurePreview();
      if (activeTreasureOrder?.orderNumber) {
        setOrderStatus(`Add the next treasure for order ${activeTreasureOrder.orderNumber}. It will stay in the same order.`);
      }
      const designField = document.getElementById("homeTreasureDesign");
      const scrollTarget = designField?.closest("label") || document.getElementById("homeDesignBuilder");
      scrollTarget?.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
      });
      designField?.focus({ preventScroll: true });
    });
  };

  const hideOrderSuccessScreen = () => {
    const screen = document.getElementById("successOverlay");
    const form = document.getElementById("homeDesignBuilder");
    screen?.remove();
    form?.classList.remove("is-order-complete");
  };

  const showAddressReview = (address) => {
    document.getElementById("addressReviewDialog")?.remove();
    const dialog = document.createElement("section");
    dialog.id = "addressReviewDialog";
    dialog.className = "address-confirmation-overlay address-review-dialog is-visible";
    dialog.setAttribute("aria-labelledby", "addressReviewTitle");
    dialog.setAttribute("aria-live", "polite");
    Object.assign(dialog.style, {
      position: "fixed",
      inset: "0",
      zIndex: "99999",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      background: "rgba(20, 10, 24, 0.72)",
      overflowY: "auto",
      boxSizing: "border-box"
    });
    dialog.style.setProperty("position", "fixed", "important");
    dialog.style.setProperty("inset", "0", "important");
    dialog.style.setProperty("z-index", "99999", "important");
    dialog.style.setProperty("display", "flex", "important");
    dialog.style.setProperty("align-items", "center", "important");
    dialog.style.setProperty("justify-content", "center", "important");
    dialog.style.setProperty("min-height", "100dvh", "important");

    const panel = document.createElement("div");
    panel.className = "address-confirmation-panel address-review-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-describedby", "addressReviewText");
    Object.assign(panel.style, {
      position: "relative",
      margin: "auto",
      width: "min(680px, 94vw)",
      maxHeight: "90vh",
      overflowY: "auto"
    });
    panel.style.setProperty("position", "relative", "important");
    panel.style.setProperty("margin", "auto", "important");
    panel.style.setProperty("width", "min(680px, 94vw)", "important");
    panel.style.setProperty("max-height", "90vh", "important");
    panel.style.setProperty("overflow-y", "auto", "important");
    panel.innerHTML = `
      <p class="order-success-kicker">Shipping Address</p>
      <h2 id="addressReviewTitle" tabindex="-1">Please confirm your shipping address</h2>
      <p id="addressReviewText">This is a local format check, not an official delivery guarantee.</p>
      <address id="addressReviewAddress"></address>
      <div class="address-review-actions">
        <button id="confirmAddressButton" class="gold-button" type="button">Confirm Address</button>
        <button id="editAddressButton" class="glass-button" type="button">Edit Address</button>
      </div>
    `;
    dialog.append(panel);
    document.body.append(dialog);

    checkoutTrace("Showing address confirmation", {
      normalizedAddress: address.normalizedAddress
    });
    pendingConfirmedAddress = address;
    addressReturnFocus = document.activeElement;
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    document.getElementById("addressReviewAddress").textContent = address.normalizedAddress;
    document.getElementById("confirmAddressButton").onclick = handleConfirmedOrderSubmission;
    document.getElementById("editAddressButton").onclick = () => {
      pendingConfirmedAddress = null;
      addressConfirmed = false;
      hideAddressReview({ returnFocus: true });
    };
    window.requestAnimationFrame(() => {
      centerAddressReviewInViewport();
      document.getElementById("addressReviewTitle")?.focus({ preventScroll: true });
    });
  };

  const centerAddressReviewInViewport = () => {
    const panel = document.querySelector("#addressReviewDialog .address-review-panel");
    if (!panel) return;
    panel.style.setProperty("transform", "none", "important");
    const rect = panel.getBoundingClientRect();
    const viewportPadding = 20;
    const desiredTop = Math.max(viewportPadding, (window.innerHeight - rect.height) / 2);
    const deltaY = desiredTop - rect.top;
    if (Math.abs(deltaY) > 1) {
      panel.style.setProperty("transform", `translateY(${Math.round(deltaY)}px)`, "important");
    }
  };

  const hideAddressReview = ({ returnFocus = false } = {}) => {
    document.getElementById("addressReviewDialog")?.remove();
    document.body.style.overflow = previousBodyOverflow;
    if (returnFocus) {
      const focusTarget = addressReturnFocus && typeof addressReturnFocus.focus === "function"
        ? addressReturnFocus
        : document.getElementById("homeShippingAddress");
      focusTarget?.focus();
    }
  };

  async function handleConfirmedOrderSubmission() {
    console.info("CONFIRM ADDRESS CLICKED");
    checkoutTrace("Confirm Address clicked", {
      hasPendingAddress: Boolean(pendingConfirmedAddress)
    });
    if (!pendingConfirmedAddress) return;
    addressConfirmed = true;
    const confirmed = pendingConfirmedAddress;
    const form = pendingOrderForm || document.getElementById("homeDesignBuilder");
    if (!form) {
      console.error("[checkout] Cannot submit order because the Create Yours form was not found.");
      return;
    }
    const confirmButton = document.getElementById("confirmAddressButton");
    if (confirmButton) {
      confirmButton.disabled = true;
      confirmButton.textContent = "Submitting Order...";
    }
    hideAddressReview();
    console.info("ADDRESS MODAL CLOSED");
    checkoutTrace("Address confirmed; calling submitHomeTreasureOrder");
    await submitHomeTreasureOrder(form, confirmed);
  }

  const beginHomeTreasureOrder = (form) => {
    if (isWallHangingPreviewSelected()) return;
    checkoutTrace("Create My Treasure submitted");
    if (form.dataset.submitting === "true") return;
    if (!getSelectedProduct()) {
      setOrderStatus("That design is not available. Please choose another design.", true);
      document.getElementById("homeTreasureDesign")?.focus();
      return;
    }
    syncCustomDescriptionField();
    syncPersonalizationField();
    if (!validatePersonalization()) return;
    if (!validateCustomDescription()) return;
    if (!validateCustomColours()) return;

    const address = validateAndNormalizeAddress();
    if (!address.valid) {
      checkoutTrace("Address validation failed", { errors: address.errors });
      setOrderStatus(address.errors[0], true);
      const firstField = !normalizeWhitespace(address.entered.street)
        ? "homeShippingAddress"
        : !normalizeWhitespace(address.entered.city)
          ? "homeCity"
          : !normalizeWhitespace(address.entered.province)
            ? "homeProvince"
            : !normalizeCanadianPostalCode(address.entered.postalCode)
              ? "homePostalCode"
              : "homeShippingAddress";
      document.getElementById(firstField)?.focus();
      return;
    }

    clearOrderStatus();
    checkoutTrace("Address validation passed", {
      normalizedAddress: address.normalizedAddress
    });
    pendingOrderForm = form;
    addressConfirmed = false;
    showAddressReview(address);
  };

  const postJson = async (url, payload) => {
    checkoutTrace("POST started", { url });
    if (typeof window.fetch === "function") {
      const response = await window.fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({}));
      console.info("API RESPONSE RECEIVED");
      console.info("Order API response received", { status: response.status, success: data.success === true });
      checkoutTrace("POST finished", {
        ok: response.ok,
        status: response.status,
        success: data.success === true,
        orderNumber: data.orderNumber || data.orderId || ""
      });
      return { ok: response.ok, status: response.status, data };
    }

    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open("POST", url, true);
      request.setRequestHeader("Content-Type", "application/json");
      request.onload = () => {
        let data = {};
        try {
          data = request.responseText ? JSON.parse(request.responseText) : {};
        } catch (error) {
          data = {};
        }
        console.info("API RESPONSE RECEIVED");
        checkoutTrace("XHR POST finished", {
          ok: request.status >= 200 && request.status < 300,
          status: request.status,
          success: data.success === true,
          orderNumber: data.orderNumber || data.orderId || ""
        });
        console.info("Order API response received", { status: request.status, success: data.success === true });
        resolve({ ok: request.status >= 200 && request.status < 300, status: request.status, data });
      };
      request.onerror = () => reject(new TypeError(`Could not reach ${url}`));
      request.ontimeout = () => reject(new TypeError(`Timed out reaching ${url}`));
      request.timeout = 20000;
      request.send(JSON.stringify(payload));
    });
  };

  const uploadCustomReferenceImage = async (apiBaseUrl, orderNumber, upload) => {
    if (!customReferenceImageBlob) return false;
    if (!upload?.token) throw new Error("The order was received, but reference photo upload authorization was not returned.");
    const response = await window.fetch(`${apiBaseUrl.replace(/\/$/, "")}/api/orders/${encodeURIComponent(orderNumber)}/reference-image`, {
      method: "POST",
      headers: {
        "Content-Type": "image/jpeg",
        "X-Reference-Upload-Token": upload.token,
        "X-File-Name": encodeURIComponent(customReferenceImageName || "reference-photo.jpg")
      },
      body: customReferenceImageBlob
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.referenceImageStored !== true) {
      throw new Error(data.error || "The reference photo could not be attached to the order.");
    }
    return true;
  };

  const syncCustomDescriptionField = () => {
    const product = getSelectedProduct();
    const wrap = document.getElementById("homeCustomDescriptionWrap");
    const textarea = document.getElementById("homeCustomDescription");
    const count = document.getElementById("homeCustomDescriptionCount");
    const referenceWrap = document.getElementById("homeCustomReferenceWrap");
    const referenceInput = document.getElementById("homeCustomReferenceImage");
    const productNameWrap = document.getElementById("homeProductNameWrap");
    const productNameInput = document.getElementById("homeProductName");
    if (!wrap || !textarea) return;

    const isCustom = isCustomProduct(product);
    textarea.required = isCustom;
    textarea.disabled = !isCustom;
    wrap.setAttribute("aria-hidden", String(!isCustom));
    if (referenceWrap) {
      referenceWrap.hidden = !isCustom;
      referenceWrap.setAttribute("aria-hidden", String(!isCustom));
      referenceWrap.classList.toggle("is-visible", isCustom);
    }
    if (referenceInput) referenceInput.disabled = !isCustom;
    if (productNameWrap) {
      productNameWrap.hidden = !isCustom;
      productNameWrap.setAttribute("aria-hidden", String(!isCustom));
      productNameWrap.classList.toggle("is-visible", isCustom);
    }
    if (productNameInput) {
      productNameInput.required = isCustom;
      productNameInput.disabled = !isCustom;
      if (!isCustom) productNameInput.setCustomValidity("");
    }

    if (isCustom) {
      wrap.hidden = false;
      window.requestAnimationFrame(() => wrap.classList.add("is-visible"));
    } else {
      wrap.classList.remove("is-visible");
      textarea.value = "";
      textarea.setCustomValidity("");
      clearCustomReferenceImage();
      window.setTimeout(() => {
        if (!isCustomProduct(getSelectedProduct())) {
          wrap.hidden = true;
        }
      }, 320);
    }
    if (count) count.textContent = `${textarea.value.length} / 500`;
  };

  const validateCustomDescription = () => {
    const product = getSelectedProduct();
    const textarea = document.getElementById("homeCustomDescription");
    const productNameInput = document.getElementById("homeProductName");
    if (!textarea || !isCustomProduct(product)) return true;

    const value = textarea.value.trim();
    let message = "";
    if (!productNameInput?.value.trim()) {
      productNameInput?.setCustomValidity("Please enter a product name for your custom design.");
      productNameInput?.reportValidity();
      setOrderStatus("Please enter a product name for your custom design.", true);
      return false;
    }
    productNameInput.setCustomValidity("");
    if (!value) {
      message = "Please describe your custom design.";
    } else if (value.length > 500) {
      message = "Please keep your custom design description under 500 characters.";
    }
    textarea.setCustomValidity(message);
    if (message) {
      textarea.reportValidity();
      setOrderStatus(message, true);
      return false;
    }
    return true;
  };

  const validateCustomColours = () => {
    if (!isCustomProduct(getSelectedProduct())) return true;
    const colours = String(document.getElementById("homeTreasureColours")?.value || "")
      .split(",")
      .map((colour) => colour.trim())
      .filter((colour) => colour && !isNoColour(colour));
    const uniqueColours = colours.filter((colour, index, list) => list.findIndex((candidate) => candidate.toLowerCase() === colour.toLowerCase()) === index);
    if (!uniqueColours.length) {
      setOrderStatus("Please choose a primary bead colour.", true);
      return false;
    }
    if (uniqueColours.length > 3) {
      setOrderStatus("Please choose no more than three bead colours. Set unused details to No Color.", true);
      return false;
    }
    return true;
  };

  const cartCheckoutRequested = () => {
    const params = new URLSearchParams(window.location.search);
    return params.get("checkout") === "cart" || sessionStorage.getItem(CART_CHECKOUT_FLAG_KEY) === "true";
  };

  let selectedRequestIndex = -1;

  const legacyCartIdToSlug = {
    1: "macaw",
    2: "natalies-butterfly",
    3: "butterfly",
    5: "flower",
    6: "big-flower",
    7: "deluxe-flower",
    8: "butterfly-with-flowers",
    9: "gecko",
    10: "baby-gecko",
    13: "soccer-ball",
    14: "turtle",
    15: "octopus",
    16: "fish",
    17: "pencil",
    19: "cross",
    20: "crab",
    22: "whale",
    23: "jellyfish",
    24: "lobster",
    25: "shark",
    27: "ladybug-backpack",
    28: "dragonfly-keychain"
  };

  const productBySlug = (slug) => productCatalogue.find(product => (
    product.slug === slug || product.legacySlugs?.includes(slug)
  )) || null;

  const trustedProductSlugFromCartItem = (item) => {
    if (item?.productId && !/^\d+$/.test(String(item.productId))) return String(item.productId);
    const numericId = String(item?.productId || item?.id || "").split(":")[0];
    const trustedProduct = productCatalogue.find(product => String(product.id) === numericId);
    if (trustedProduct) return trustedProduct.slug;
    if (legacyCartIdToSlug[numericId]) return legacyCartIdToSlug[numericId];
    const name = String(item?.name || item?.description || "").toLowerCase();
    if (name.includes("natalie")) return "natalies-butterfly";
    if (name.includes("macaw")) return "macaw";
    if (name.includes("butterfly") && name.includes("flower")) return "butterfly-with-flowers";
    if (name.includes("big") && name.includes("flower")) return "big-flower";
    if ((name.includes("deluxe") || name.includes("intricated")) && name.includes("flower")) return "deluxe-flower";
    if (name.includes("butterfly")) return "butterfly";
    if (name.includes("gecko")) return "gecko";
    if (name.includes("flower")) return "flower";
    if (name.includes("turtle")) return "turtle";
    if (name.includes("fish")) return "fish";
    if (name.includes("crab")) return "crab";
    if (name.includes("penguin")) return "penguin";
    if (name.includes("octopus")) return "octopus";
    if (name.includes("soccer")) return "soccer-ball";
    if (name.includes("pencil")) return "pencil";
    if (name.includes("cross")) return "cross";
    return "custom-idea";
  };

  const normalizeRequestItem = (item) => {
    const options = item?.options && typeof item.options === "object" ? item.options : {};
    const productId = trustedProductSlugFromCartItem(item);
    const product = productBySlug(productId);
    const personalizationText = String(item?.personalizationText || item?.personalization || options.personalizationText || "").trim();
    const personalizationType = String(item?.personalizationType || options.personalizationType || (personalizationText ? "name" : "none")).trim().toLowerCase();
    const quantity = Math.max(1, Number.parseInt(item?.quantity, 10) || 1);
    const unitPriceCents = Number.isFinite(Number(item?.unitPriceCents))
      ? Math.max(0, Math.round(Number(item.unitPriceCents)))
      : Number.isFinite(Number(item?.price))
        ? Math.max(0, Math.round(Number(item.price) * 100))
        : Math.max(0, Math.round(Number(product?.basePriceCents || product?.basePrice || 0)));
    const design = String(product?.name || item?.name || "Custom Idea").trim();
    const trustedImage = product?.referenceImageUrl || product?.imageUrl || product?.previewImageUrl || "";
    const image = String(product?.slug === "custom-idea" ? (item?.image || trustedImage) : (trustedImage || item?.image || "")).trim();
    return {
      productId,
      product,
      design,
      image,
      imageFocusClass: String(item?.imageFocusClass || product?.photoFocusClass || "").trim(),
      colours: String(item?.colours || item?.colors || options.colours || options.colors || "").trim(),
      hardware: String(item?.hardware || item?.keychainType || options.hardware || options.keychainType || "").trim(),
      personalization: personalizationText,
      personalizationType: personalizationType === "initials" || personalizationType === "name" ? personalizationType : "none",
      personalizationText,
      requestedProductName: String(item?.requestedProductName || options.requestedProductName || "").trim(),
      customDescription: String(item?.customDescription || (item?.isCustom ? item?.description : "") || "").trim(),
      quantity,
      unitPriceCents,
      lineTotalCents: unitPriceCents * quantity
    };
  };

  const loadStoredRequestItems = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalizeRequestItem).filter(item => item.productId && item.design && item.quantity > 0);
    } catch (error) {
      console.error("[checkout] Could not load cart checkout items", error);
      return [];
    }
  };

  const saveStoredRequestItems = (items) => {
    const normalized = items.map((item) => ({
      productId: item.productId,
      name: item.design,
      price: item.unitPriceCents / 100,
      image: item.image,
      imageFocusClass: item.imageFocusClass,
      quantity: item.quantity,
      options: {
        colours: item.colours,
        hardware: item.hardware,
        personalizationType: item.personalizationType,
        personalizationText: item.personalizationText,
        requestedProductName: item.requestedProductName
      },
      customDescription: item.customDescription,
      availability: "made to order"
    }));
    if (normalized.length) {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(normalized));
    } else {
      localStorage.removeItem(CART_STORAGE_KEY);
      sessionStorage.removeItem(CART_CHECKOUT_FLAG_KEY);
    }
  };

  const checkoutCartItems = () => loadStoredRequestItems().map((item) => ({
    productId: item.productId,
    design: item.design,
    colours: item.colours,
    hardware: item.hardware,
    personalization: item.personalizationText,
    personalizationType: item.personalizationType,
    personalizationText: item.personalizationText,
    requestedProductName: item.requestedProductName,
    customDescription: item.customDescription,
    quantity: item.quantity
  }));

  const renderTreasureRequestSummary = () => {
    const summary = document.getElementById("treasureRequestSummary");
    const itemsWrap = document.getElementById("treasureRequestItems");
    const totals = document.getElementById("treasureRequestTotals");
    if (!summary || !itemsWrap || !totals) return;

    const items = loadStoredRequestItems();
    summary.hidden = items.length === 0;
    if (!items.length) {
      itemsWrap.innerHTML = "";
      totals.textContent = "";
      selectedRequestIndex = -1;
      return;
    }

    if (selectedRequestIndex >= items.length) selectedRequestIndex = items.length - 1;
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalCents = items.reduce((sum, item) => sum + item.lineTotalCents, 0);
    itemsWrap.innerHTML = items.map((item, index) => {
      const personalization = item.personalizationType !== "none" && item.personalizationText
        ? `${titleCase(item.personalizationType)}: ${item.personalizationText}`
        : "No personalization";
      const options = [
        `Product Name: ${item.requestedProductName || "None"}`,
        item.colours ? `Colours: ${item.colours}` : "",
        item.hardware ? `Hardware: ${item.hardware}` : "",
        personalization
      ].filter(Boolean).join(" | ");
      const thumbClasses = ["treasure-request-thumb", item.imageFocusClass].filter(Boolean).join(" ");
      const thumb = item.image
        ? `<span class="${escapeHtml(thumbClasses)}"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.design)} design reference"><small>Design reference — your selected colours are listed below.</small></span>`
        : `<span class="treasure-request-thumb image-missing" data-placeholder="${escapeHtml(item.design)} approved image unavailable"></span>`;
      return `
        <article class="treasure-request-item${index === selectedRequestIndex ? " is-selected" : ""}" data-request-index="${index}">
          ${thumb}
          <div>
            <strong class="treasure-request-name">${escapeHtml(item.design)}</strong>
            <p class="treasure-request-meta">${escapeHtml(options)}</p>
            <p class="treasure-request-price">Unit price: ${formatCents(item.unitPriceCents)} | Line total: ${formatCents(item.lineTotalCents)}</p>
          </div>
          <div class="treasure-request-controls">
            <div class="treasure-request-quantity" aria-label="Quantity controls for ${escapeHtml(item.design)}">
              <button type="button" data-request-action="decrease" data-request-index="${index}" aria-label="Decrease ${escapeHtml(item.design)} quantity">-</button>
              <span>${item.quantity}</span>
              <button type="button" data-request-action="increase" data-request-index="${index}" aria-label="Increase ${escapeHtml(item.design)} quantity">+</button>
            </div>
            <button class="treasure-request-remove" type="button" data-request-action="remove" data-request-index="${index}">Remove</button>
          </div>
        </article>
      `;
    }).join("");
    totals.textContent = `${totalQuantity} item${totalQuantity === 1 ? "" : "s"} in this request | Combined total: ${formatCents(totalCents)}`;
  };

  const applyRequestItemToBuilder = (index) => {
    const items = loadStoredRequestItems();
    const item = items[index];
    if (!item) return;
    selectedRequestIndex = index;
    const product = item.product || productBySlug(item.productId);
    const design = document.getElementById("homeTreasureDesign");
    const colours = document.getElementById("homeTreasureColours");
    const hardware = document.getElementById("homeTreasureHardware");
    const quantity = document.getElementById("homeTreasureQuantity");
    const personalizationEnabled = document.getElementById("homePersonalizationEnabled");
    const personalizationKind = document.getElementById("homePersonalizationKind");
    const personalizationText = document.getElementById("homePersonalizationText");
    const productName = document.getElementById("homeProductName");
    const customDescription = document.getElementById("homeCustomDescription");

    if (design && product?.slug) design.value = product.slug;
    if (!product && item.productId) {
      console.warn("[checkout] Missing product catalogue record for request item", item.productId);
    }
    if (colours) colours.value = item.colours || (product?.defaultColours || ["Purple", "Cream", "Gold"]).join(", ");
    if (hardware) hardware.value = item.hardware || "Silver";
    if (quantity) quantity.value = String(item.quantity || 1);
    if (personalizationEnabled) personalizationEnabled.value = item.personalizationType !== "none" && item.personalizationText ? "yes" : "no";
    if (personalizationKind) personalizationKind.value = item.personalizationType === "initials" ? "initials" : "name";
    if (personalizationText) personalizationText.value = item.personalizationText || "";
    if (productName) productName.value = item.requestedProductName || "";
    if (customDescription) customDescription.value = item.customDescription || "";

    syncCustomDescriptionField();
    syncPersonalizationField();
    syncDesignColourControls(product);
    const storedColours = String(item.colours || "").split(",").map(titleCase).filter(Boolean);
    if (storedColours.length) {
      const mainChoice = document.querySelector(`#homeMainColourSwatches input[value="${storedColours[0]}"]`);
      if (mainChoice) mainChoice.checked = true;
      const partChoices = [...document.querySelectorAll("#homePartColourControls select[data-part]")];
      partChoices.forEach((select, colourIndex) => {
        const selected = storedColours[Math.min(colourIndex + 1, storedColours.length - 1)];
        if ([...select.options].some(option => option.value === selected)) select.value = selected;
      });
      const accentValue = storedColours[storedColours.length - 1];
      const accentChoice = document.querySelector(`#homeAccentColourSwatches input[value="${accentValue}"]`);
      if (accentChoice) accentChoice.checked = true;
    }
    renderHomeTreasurePreview();
    if (item.image) {
      const imageProduct = {
        name: item.design,
        photoFocusClass: item.imageFocusClass
      };
      const referenceImage = document.getElementById("homeReferenceImage");
      const referenceFrame = referenceImage?.closest(".workspace-photo-primary");
      const selectedPhoto = document.getElementById("homeSelectedProductPhoto");
      const selectedFrame = selectedPhoto?.closest(".home-selected-product-photo");
      const referenceProductPhoto = document.getElementById("homeReferenceProductPhoto");
      const referenceProductFrame = referenceProductPhoto?.closest(".home-reference-product-photo");
      setProductImage(referenceImage, referenceFrame, imageProduct, item.image, "reference image");
      setProductImage(selectedPhoto, selectedFrame, imageProduct, item.image, "product photo");
      setProductImage(referenceProductPhoto, referenceProductFrame, imageProduct, item.image, "reference photo");
      [referenceFrame, selectedFrame, referenceProductFrame].forEach((frame) => {
        if (!frame) return;
        Array.from(frame.classList)
          .filter(className => className.startsWith("focus-"))
          .forEach(className => frame.classList.remove(className));
        if (item.imageFocusClass) frame.classList.add(item.imageFocusClass);
      });
    }
    renderTreasureRequestSummary();
  };

  const setupTreasureRequestSummary = () => {
    const summary = document.getElementById("treasureRequestSummary");
    if (!summary || summary.dataset.ready === "true") return;
    summary.dataset.ready = "true";
    summary.addEventListener("click", (event) => {
      const actionButton = event.target.closest("[data-request-action]");
      const itemCard = event.target.closest(".treasure-request-item");
      const index = Number.parseInt((actionButton || itemCard)?.dataset.requestIndex, 10);
      if (!Number.isInteger(index)) return;

      const items = loadStoredRequestItems();
      const item = items[index];
      if (!item) return;

      if (actionButton) {
        const action = actionButton.dataset.requestAction;
        if (action === "increase") {
          item.quantity += 1;
        } else if (action === "decrease") {
          item.quantity -= 1;
        } else if (action === "remove") {
          items.splice(index, 1);
          selectedRequestIndex = Math.min(selectedRequestIndex, items.length - 1);
          saveStoredRequestItems(items);
          renderTreasureRequestSummary();
          return;
        }
        if (item.quantity <= 0) {
          items.splice(index, 1);
        }
        saveStoredRequestItems(items);
        renderTreasureRequestSummary();
        return;
      }

      applyRequestItemToBuilder(index);
    });
    renderTreasureRequestSummary();
  };

  const buildHomeTreasureOrder = (confirmedAddress) => {
    checkoutTrace("Building order payload");
    const product = getSelectedProduct();
    const design = product?.name || "Custom idea";
    const colours = document.getElementById("homeTreasureColours")?.value.trim() || "Custom colours";
    const colourPlacement = document.getElementById("homeColourPlacement")?.value.trim() || "";
    const hardware = currentHardwareValue(product);
    const quantity = Number(document.getElementById("homeTreasureQuantity")?.value || 1);
    const personalization = getPersonalizationState();
    const requestedProductName = isCustomProduct(product) ? (document.getElementById("homeProductName")?.value.trim() || "") : "";
    const customDescription = isCustomProduct(product) ? (document.getElementById("homeCustomDescription")?.value.trim() || "") : "";
    const address = confirmedAddress || validateAndNormalizeAddress();

    const cartItems = checkoutCartItems();
    const orderItems = cartItems.length ? cartItems : [{
      productId: product?.slug || "custom-idea",
      design,
      colours,
      colourPlacement,
      hardware,
      personalization: personalization.text,
      personalizationType: personalization.type,
      personalizationText: personalization.text,
      requestedProductName,
      customDescription,
      referenceImageRequested: isCustomProduct(product) && Boolean(customReferenceImageBlob),
      quantity
    }];

    return {
      customer: {
        name: document.getElementById("homeCustomerName")?.value.trim() || "",
        email: document.getElementById("homeCustomerEmail")?.value.trim() || "",
        phone: document.getElementById("homeCustomerPhone")?.value.trim() || ""
      },
      shipping: {
        address: address.normalizedAddress || document.getElementById("homeShippingAddress")?.value.trim() || "",
        street: address.normalized?.street || document.getElementById("homeShippingAddress")?.value.trim() || "",
        city: address.normalized?.city || document.getElementById("homeCity")?.value.trim() || "",
        province: address.normalized?.province || document.getElementById("homeProvince")?.value.trim() || "",
        postalCode: address.normalized?.postalCode || document.getElementById("homePostalCode")?.value.trim() || "",
        country: address.normalized?.country || document.getElementById("homeCountry")?.value.trim() || "Canada",
        addressAsEntered: address.addressAsEntered || "",
        normalizedAddress: address.normalizedAddress || ""
      },
      notes: "",
      website: document.getElementById("homeOrderWebsite")?.value || "",
      items: orderItems
    };
  };

  const submitHomeTreasureOrder = async (form, confirmedAddress) => {
    if (isWallHangingPreviewSelected()) return;
    const button = document.getElementById("homeTreasureButton");
    checkoutTrace("submitHomeTreasureOrder called", {
      hasConfirmedAddress: Boolean(confirmedAddress),
      alreadySubmitting: form.dataset.submitting === "true"
    });
    if (form.dataset.submitting === "true") return;
    if (!confirmedAddress) return beginHomeTreasureOrder(form);

    form.dataset.submitting = "true";
    if (button) {
      button.disabled = true;
      button.textContent = "Submitting...";
    }
    setOrderStatus("Submitting your order securely...");

    const apiBaseUrl = getOrderApiBaseUrl();
    const isLocalApi = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(apiBaseUrl);
    let orderSucceeded = false;
    try {
      const submittedOrder = buildHomeTreasureOrder(confirmedAddress);
      if (!form.dataset.orderSubmissionKey) {
        const randomBytes = new Uint8Array(24);
        window.crypto.getRandomValues(randomBytes);
        form.dataset.orderSubmissionKey = Array.from(randomBytes, byte => byte.toString(16).padStart(2, "0")).join("");
      }
      submittedOrder.submissionKey = form.dataset.orderSubmissionKey;
      const storedRequestItems = loadStoredRequestItems();
      const extendingOrderNumber = activeTreasureOrder?.orderNumber && storedRequestItems.length === 0 && submittedOrder.items.length === 1
        ? activeTreasureOrder.orderNumber
        : "";
      const orderApiUrl = extendingOrderNumber
        ? `${apiBaseUrl.replace(/\/$/, "")}/api/orders/${encodeURIComponent(extendingOrderNumber)}/items`
        : `${apiBaseUrl.replace(/\/$/, "")}/api/orders`;
      const orderPayload = extendingOrderNumber
        ? {
          item: submittedOrder.items[0],
          website: submittedOrder.website
        }
        : submittedOrder;
      console.info("SUBMIT ORDER STARTED");
      console.info("Submitting order");
      checkoutTrace("Submitting order to API", {
        orderApiUrl,
        productId: submittedOrder.items?.[0]?.productId,
        itemCount: submittedOrder.items?.length || 0,
        normalizedAddress: submittedOrder.shipping?.normalizedAddress,
        extendingOrderNumber: extendingOrderNumber || null
      });
      const { ok, status, data } = await postJson(orderApiUrl, orderPayload);
      if (!ok || !data.success) {
        checkoutTrace("Order API rejected submission", { ok, status, error: data.error });
        throw new Error(data.error || `Order could not be submitted. API returned HTTP ${status}.`);
      }

      orderSucceeded = true;
      if (customReferenceImageBlob) {
        try {
          data.referenceImageSupplied = await uploadCustomReferenceImage(
            apiBaseUrl,
            data.orderNumber || data.orderId || extendingOrderNumber,
            Array.isArray(data.referenceUploads) ? data.referenceUploads[0] : null
          );
        } catch (referenceError) {
          data.referenceImageSupplied = false;
          data.referenceImageUploadFailed = true;
          console.error("[checkout] Reference photo upload failed", referenceError);
        }
      }
      activeTreasureOrder = {
        orderNumber: data.orderNumber || data.orderId || extendingOrderNumber,
        total: data.total,
        currency: data.currency || "CAD",
        items: Array.isArray(data.items) ? data.items : [],
        etransferEmail: data.etransferEmail || "foreverbeaded1@gmail.com",
        referenceImageSupplied: data.referenceImageSupplied === true
      };
      console.info("ORDER SAVED");
      console.info("Order saved");
      console.info("Email result received", { emailSent: data.emailSent === true });
      checkoutTrace("Order saved; opening success modal", {
        orderNumber: data.orderNumber || data.orderId || "",
        emailSent: data.emailSent === true
      });
      try {
        console.info("SHOW SUCCESS PANEL");
        console.info("Showing success screen");
        showOrderSuccessScreen(data);
      } catch (modalError) {
        console.error("[checkout] Success modal failed; showing emergency fallback", modalError);
        const { panel } = createSuccessOverlay();
        panel.textContent = `SUCCESS PANEL TEST\nOrder ${data.orderNumber || data.orderId || ""} received. Total ${formatCents(data.total, data.currency)}. Send e-Transfer to ${data.etransferEmail || "foreverbeaded1@gmail.com"}.`;
      }
      if (button) {
        button.disabled = true;
        button.textContent = "Order Received";
      }
      if (cartCheckoutRequested()) {
        localStorage.removeItem(CART_STORAGE_KEY);
        sessionStorage.removeItem(CART_CHECKOUT_FLAG_KEY);
      } else if (storedRequestItems.length) {
        localStorage.removeItem(CART_STORAGE_KEY);
      }
      renderTreasureRequestSummary();
      checkoutTrace("Checkout complete; success modal displayed");
    } catch (error) {
      console.error("[checkout] Order submission failed", error);
      const message = error instanceof TypeError && /fetch/i.test(error.message)
        ? `Could not reach the order API at ${apiBaseUrl.replace(/\/$/, "")}/api/orders. Make sure the Forever Beaded backend is running.`
        : (error?.message || "Unknown order submission error.");
      setOrderStatus(isLocalApi
        ? `Order submission failed: ${message}`
        : "Your order could not be submitted right now. Please check your details and try again, or contact Forever Beaded at foreverbeaded1@gmail.com.",
        true);
    } finally {
      form.dataset.submitting = "false";
      if (button && !orderSucceeded) {
        button.disabled = false;
        button.textContent = "Create My Treasure";
      }
    }
  };

  const setupHomeDesignBuilder = () => {
    const form = document.getElementById("homeDesignBuilder");
    if (!form) return;

    populateDesignOptions();
    applyRequestedDesignSelection();
    applyRequestedIdea();
    form.addEventListener("input", renderHomeTreasurePreview);
    form.addEventListener("change", () => {
      syncCustomDescriptionField();
      syncPersonalizationField();
      renderHomeTreasurePreview();
    });
    document.getElementById("homePersonalizationEnabled")?.addEventListener("change", () => {
      syncPersonalizationField();
      validatePersonalization(false);
      renderHomeTreasurePreview();
    });
    document.getElementById("homePersonalizationKind")?.addEventListener("change", () => {
      syncPersonalizationField();
      validatePersonalization(false);
      renderHomeTreasurePreview();
    });
    document.getElementById("homePersonalizationText")?.addEventListener("input", () => {
      normalizePersonalizationTextInput();
      validatePersonalization(false);
      renderHomeTreasurePreview();
    });
    document.getElementById("homeCustomDescription")?.addEventListener("input", () => {
      syncCustomDescriptionField();
      validateCustomDescription();
      renderHomeTreasurePreview();
    });
    document.getElementById("homeCustomReferenceImage")?.addEventListener("change", async (event) => {
      const file = event.currentTarget.files?.[0] || null;
      if (!file) {
        renderHomeTreasurePreview();
        return;
      }
      const status = document.getElementById("homeCustomReferenceStatus");
      if (status) status.textContent = "Preparing photo...";
      try {
        const processedBlob = await processCustomReferenceImage(file);
        clearCustomReferenceImage();
        customReferenceImageBlob = processedBlob;
        customReferenceImageName = file.name;
        customReferenceImageDataUrl = URL.createObjectURL(processedBlob);
        const preview = document.getElementById("homeCustomReferencePreview");
        const previewImage = document.getElementById("homeCustomReferencePreviewImage");
        if (previewImage) previewImage.src = customReferenceImageDataUrl;
        if (preview) preview.hidden = false;
        if (status) status.textContent = `Ready to attach ${file.name} to this order.`;
        renderHomeTreasurePreview();
      } catch (error) {
        clearCustomReferenceImage();
        setOrderStatus(error.message || "That reference image could not be read. Please try another image.", true);
        renderHomeTreasurePreview();
      }
    });
    document.getElementById("homeCustomReferenceReplace")?.addEventListener("click", () => {
      document.getElementById("homeCustomReferenceImage")?.click();
    });
    document.getElementById("homeCustomReferenceRemove")?.addEventListener("click", () => {
      clearCustomReferenceImage();
      renderHomeTreasurePreview();
      setOrderStatus("Reference photo removed.");
    });
    document.getElementById("homeTreasureHardware")?.addEventListener("change", () => {
      syncHardwarePreviewSample();
      renderHomeTreasurePreview();
    });
    document.getElementById("homeTreasureHardware")?.addEventListener("input", () => {
      syncHardwarePreviewSample();
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      beginHomeTreasureOrder(form);
    });
    setupTreasureRequestSummary();
    syncCustomDescriptionField();
    syncPersonalizationField();
    renderHomeTreasurePreview();
    const storedRequestItems = loadStoredRequestItems();
    if (storedRequestItems.length && !requestedDesignValue()) {
      applyRequestItemToBuilder(0);
    }
    if (cartCheckoutRequested() && storedRequestItems.length) {
      setOrderStatus("Your cart treasures are ready. Please complete your customer details and shipping address to place one e-Transfer order.");
      form.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
      });
    }
    scrollToRequestedDesign();
  };

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const easeInOut = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const cubicPoint = (a, b, c, d, t) => {
    const mt = 1 - t;
    return {
      x: (mt * mt * mt * a.x) + (3 * mt * mt * t * b.x) + (3 * mt * t * t * c.x) + (t * t * t * d.x),
      y: (mt * mt * mt * a.y) + (3 * mt * mt * t * b.y) + (3 * mt * t * t * c.y) + (t * t * t * d.y)
    };
  };

  const pointForElement = (selector, fallback) => {
    const element = document.querySelector(selector);
    if (!element) return fallback;
    const rect = element.getBoundingClientRect();
    if (rect.bottom < -window.innerHeight || rect.top > window.innerHeight * 2) return fallback;
    return {
      x: clamp(rect.left + rect.width * .5, 110, window.innerWidth - 110),
      y: clamp(rect.top + rect.height * .5, 150, window.innerHeight * .52)
    };
  };

  const setButterflyPose = (butterfly, point, rotation, scale, opacity) => {
    butterfly.style.opacity = String(opacity);
    butterfly.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`;
  };

  const animateMonarch = (butterfly, options) => {
    const startedAt = performance.now() + (options.delay || 0);
    const duration = options.duration;

    function frame(now) {
      if (now < startedAt) {
        requestAnimationFrame(frame);
        return;
      }

      const raw = clamp((now - startedAt) / duration, 0, 1);
      const viewport = { width: window.innerWidth, height: window.innerHeight };
      const flower = pointForElement(".workspace-photo-flower", {
        x: viewport.width * .66,
        y: viewport.height * .48
      });
      const exclusive = pointForElement(".hero-feature", {
        x: viewport.width * .86,
        y: viewport.height * .24
      });
      const book = pointForElement(".hero-book-scene", {
        x: viewport.width * .22,
        y: viewport.height * .58
      });
      const title = pointForElement("#customTitle", {
        x: viewport.width * .52,
        y: viewport.height * .24
      });
      let position;
      let rotation;
      let scale;
      let opacity = raw < .05 ? raw / .05 : raw > .985 ? (1 - raw) / .015 : 1;

      butterfly.classList.add("is-flying");
      butterfly.classList.toggle("is-resting", options.role === "flower" && raw > .42 && raw < .6);

      if (options.role === "close") {
        if (raw < .34) {
          const t = easeInOut(raw / .34);
          position = cubicPoint(
            { x: -230, y: viewport.height * .62 },
            { x: viewport.width * .08, y: viewport.height * .18 },
            { x: viewport.width * .32, y: viewport.height * .62 },
            { x: viewport.width * .5, y: viewport.height * .36 },
            t
          );
          rotation = -14 + Math.sin(t * Math.PI * 2.2) * 24;
          scale = 1.05 + Math.sin(t * Math.PI) * .42;
        } else if (raw < .62) {
          const t = easeInOut((raw - .34) / .28);
          position = cubicPoint(
            { x: viewport.width * .5, y: viewport.height * .36 },
            { x: viewport.width * .62, y: viewport.height * .18 },
            { x: book.x + 120, y: book.y - 170 },
            { x: book.x + 40, y: book.y - 92 },
            t
          );
          rotation = Math.sin(t * Math.PI * 2) * 18;
          scale = 1.18 - t * .34;
        } else {
          const t = easeInOut((raw - .62) / .38);
          position = cubicPoint(
            { x: book.x + 40, y: book.y - 92 },
            { x: book.x + 210, y: book.y - 190 },
            { x: viewport.width * .72, y: viewport.height * .22 },
            { x: viewport.width + 160, y: viewport.height * .46 },
            t
          );
          rotation = -8 + Math.sin(t * Math.PI * 3) * 20;
          scale = .86 + Math.sin(t * Math.PI) * .12;
        }
      } else if (options.role === "flower") {
        if (raw < .28) {
          const t = easeInOut(raw / .28);
          position = cubicPoint(
            { x: -150, y: viewport.height * .48 },
            { x: viewport.width * .18, y: viewport.height * .22 },
            { x: viewport.width * .42, y: viewport.height * .58 },
            { x: flower.x - 115, y: flower.y - 72 },
            t
          );
          rotation = -10 + Math.sin(t * Math.PI * 2) * 20;
          scale = .76 + Math.sin(t * Math.PI) * .18;
        } else if (raw < .42) {
          const t = (raw - .28) / .14;
          const angle = (t * Math.PI * 2.25) - Math.PI * .65;
          position = {
            x: flower.x + Math.cos(angle) * Math.min(96, viewport.width * .11),
            y: flower.y + Math.sin(angle) * Math.min(62, viewport.height * .09)
          };
          rotation = Math.sin(angle) * 26;
          scale = .9 + Math.sin(t * Math.PI) * .08;
        } else if (raw < .6) {
          const t = (raw - .42) / .18;
          position = {
            x: flower.x + Math.sin(t * Math.PI * 2) * 18,
            y: flower.y - 34 + Math.sin(t * Math.PI * 4) * 7
          };
          rotation = Math.sin(t * Math.PI * 2) * 6;
          scale = .92;
        } else {
          const t = easeInOut((raw - .6) / .4);
          position = cubicPoint(
            { x: flower.x, y: flower.y - 34 },
            { x: viewport.width * .48, y: viewport.height * .16 },
            { x: exclusive.x, y: exclusive.y },
            { x: viewport.width + 180, y: clamp(exclusive.y + 60, 130, viewport.height * .62) },
            t
          );
          rotation = -4 + Math.sin(t * Math.PI * 3) * 24;
          scale = .86 + Math.sin(t * Math.PI) * .14;
        }
      } else if (options.role === "title") {
        const t = easeInOut(raw);
        position = cubicPoint(
          { x: viewport.width + 150, y: title.y - 36 },
          { x: viewport.width * .72, y: title.y - 102 },
          { x: viewport.width * .46, y: title.y + 62 },
          { x: -150, y: title.y + 24 },
          t
        );
        rotation = Math.sin(t * Math.PI * 3.2) * 18 - 8;
        scale = .72 + Math.sin(t * Math.PI) * .1;
        opacity = raw < .06 ? raw / .06 : raw > .965 ? (1 - raw) / .035 : .92;
      } else {
        const t = easeInOut(raw);
        const side = options.seed % 2 === 0 ? 1 : -1;
        const depth = options.role === "depth-far" ? .56 : .68;
        position = cubicPoint(
          { x: side > 0 ? viewport.width + 120 : -120, y: viewport.height * (.24 + options.seed * .035) },
          { x: viewport.width * (.78 - options.seed * .025), y: viewport.height * (.18 + options.seed * .025) },
          { x: flower.x + side * 95, y: flower.y - 105 },
          { x: side > 0 ? -120 : viewport.width + 120, y: viewport.height * (.42 + options.seed * .04) },
          t
        );
        rotation = Math.sin(t * Math.PI * 4 + options.seed) * 22;
        scale = depth + Math.sin(t * Math.PI) * .14;
        opacity = raw < .08 ? raw / .08 : raw > .965 ? (1 - raw) / .035 : .82;
      }

      const bob = Math.sin(raw * Math.PI * (options.role === "close" ? 12 : 18) + options.seed) * (options.role === "close" ? 14 : 10);
      position.y += options.role === "title" ? Math.sin(raw * Math.PI * 12 + options.seed) * 8 : bob;
      setButterflyPose(butterfly, position, rotation, scale, clamp(opacity, 0, 1));

      if (raw < 1) {
        requestAnimationFrame(frame);
      } else {
        butterfly.classList.remove("is-flying", "is-resting");
        butterfly.style.opacity = "0";
      }
    }

    requestAnimationFrame(frame);
  };

  const setupChapterTwoButterflies = () => {
    const sections = ["chapterOne", "collections", "chapterThree", "chapterFour", "meetMaker", "kindWords", "beginStory"]
      .map(id => document.getElementById(id))
      .filter(Boolean);
    let layer = document.getElementById("chapterTwoButterflyLayer");
    const monarchMarkup = `
      <span class="svg-monarch svg-monarch-main" data-butterfly="main">
        <span class="monarch-shadow"></span>
        <img class="monarch-whole" src="images/monarch-cover-realistic.png" alt="" draggable="false" decoding="async">
        <span class="left-wing monarch-textured-wing"></span>
        <span class="right-wing monarch-textured-wing"></span>
      </span>
      <span class="svg-monarch svg-monarch-small svg-monarch-small-one" data-butterfly="small-one">
        <span class="monarch-shadow"></span>
        <img class="monarch-whole" src="images/monarch-cover-realistic.png" alt="" draggable="false" decoding="async">
        <span class="left-wing monarch-textured-wing"></span>
        <span class="right-wing monarch-textured-wing"></span>
      </span>
      <span class="svg-monarch svg-monarch-small svg-monarch-small-two" data-butterfly="small-two">
        <span class="monarch-shadow"></span>
        <img class="monarch-whole" src="images/monarch-cover-realistic.png" alt="" draggable="false" decoding="async">
        <span class="left-wing monarch-textured-wing"></span>
        <span class="right-wing monarch-textured-wing"></span>
      </span>`;

    if (!layer && sections.length) {
      layer = document.createElement("div");
      layer.id = "chapterTwoButterflyLayer";
      layer.className = "chapter-two-butterfly-layer";
      layer.setAttribute("aria-hidden", "true");
      document.body.appendChild(layer);
    }

    if (!sections.length || !layer) return;
    layer.innerHTML = monarchMarkup;

    const main = layer.querySelector(".svg-monarch-main");
    const smallOne = layer.querySelector(".svg-monarch-small-one");
    const smallTwo = layer.querySelector(".svg-monarch-small-two");
    const template = main || smallOne || smallTwo;
    const createExtra = (className) => {
      if (!template) return null;
      const clone = template.cloneNode(true);
      clone.className = `svg-monarch ${className}`;
      clone.dataset.butterfly = className;
      clone.style.opacity = "0";
      layer.appendChild(clone);
      return clone;
    };
    const titleButterfly = layer.querySelector(".svg-monarch-title") || createExtra("svg-monarch-title");
    const depthButterfly = layer.querySelector(".svg-monarch-depth") || createExtra("svg-monarch-depth");
    let flightTimer = null;
    let flightStarted = false;

    main?.classList.add("svg-monarch-close");
    smallOne?.classList.add("svg-monarch-flower");
    smallTwo?.classList.add("svg-monarch-depth");

    const runFlightPass = () => {
      if (main) animateMonarch(main, { role: "close", duration: 32000, delay: 0, seed: 1 });
      if (smallOne) animateMonarch(smallOne, { role: "flower", duration: 35000, delay: 1200, seed: 2 });
      if (titleButterfly) animateMonarch(titleButterfly, { role: "title", duration: 30000, delay: 3600, seed: 3 });
      if (smallTwo) animateMonarch(smallTwo, { role: "depth-near", duration: 33000, delay: 5200, seed: 4 });
      if (depthButterfly) animateMonarch(depthButterfly, { role: "depth-far", duration: 36000, delay: 7200, seed: 5 });
    };

    const startFlight = () => {
      if (flightStarted) return;
      flightStarted = true;
      window.setTimeout(runFlightPass, 650);
      flightTimer = window.setInterval(runFlightPass, 43000);
    };

    startFlight();

    window.addEventListener("pagehide", () => {
      if (flightTimer) window.clearInterval(flightTimer);
    }, { once: true });
  };

  window.FOREVER_BEADED_PREVIEW_RENDERER = Object.freeze({
    colourOptions: Object.freeze([...customizerColourOptions]),
    normalizeColour,
    colourPartsForProduct,
    render(preview, product, options = {}) {
      if (!preview || !product) return null;
      const defaults = (product.defaultColours || ["Purple", "Cream", "Gold"]).map(titleCase);
      const parts = colourPartsForProduct(product);
      const mainColour = options.mainColour || defaults[0] || "Purple";
      const accentColour = options.accentColour !== undefined
        ? options.accentColour
        : (product.previewSupportsAccent === false ? "No Color" : (product.previewAccentDefault || defaults[2] || "Gold"));
      const suppliedParts = Array.isArray(options.partSelections) ? options.partSelections : [];
      const partSelections = parts.map((part, index) => ({
        part,
        colour: suppliedParts.find(item => item.part === part)?.colour || product.previewPartDefaults?.[part] || defaults[(index + 1) % defaults.length] || "Cream"
      }));
      const selections = { mainColour, accentColour, partSelections };
      const hardware = productUsesSelectableHardware(product)
        ? (product.hardwareOptions.includes(options.hardware) ? options.hardware : product.hardwareOptions[0])
        : "";
      renderFinishedTreasurePicture(preview, product, selections, {
        hardware,
        personalization: options.personalization || "",
        allowUnverifiedPattern: options.allowUnverifiedPattern === true
      });
      return { selections, hardware, parts };
    }
  });

  document.addEventListener("click", saveCategoryJump);

  const setupPage = () => {
    if (!document.body.classList.contains("world-create")) setupBackToTop();
    setupExclusiveProductLinks();
    setupHomeDesignBuilder();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupPage);
  } else {
    setupPage();
  }
})();
