// Designer frontend script
// - Adds furniture pieces from toolbar
// - Makes them draggable, resizable and rotatable
// - Calls backend APIs for details and AI suggestion
// - Simple delete/trash mode

(function() {

  function createFurniture(type, x, y, w, h, rotation) {
    const planner = document.getElementById('planner');
    const piece = document.createElement('div');
    piece.classList.add('furniture', type);
    piece.style.left = x + 'px';
    piece.style.top = y + 'px';
    piece.style.width = w + 'px';
    piece.style.height = h + 'px';
    piece.style.transform = `rotate(${rotation || 0}deg)`;
    piece.textContent = type;
    piece.draggable = true;

    // Optional delete or drag handlers
    piece.addEventListener('dragstart', dragStart);
    piece.addEventListener('dblclick', () => piece.remove());

    planner.appendChild(piece);
  }


  function makeInteractive(el, handle, rotateEl) {
    // drag
    let isDragging = false, origin = {x:0,y:0}, start = {x:0,y:0};
    el.addEventListener('pointerdown', (e) => {
      if (e.target === handle || e.target === rotateEl) return;
      isDragging = true;
      origin = {x: e.clientX, y: e.clientY};
      start = {x: parseFloat(el.style.left), y: parseFloat(el.style.top)};
      el.setPointerCapture(e.pointerId);
    });
    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - origin.x;
      const dy = e.clientY - origin.y;
      el.style.left = (start.x + dx) + 'px';
      el.style.top = (start.y + dy) + 'px';
    });
    window.addEventListener('pointerup', (e) => {
      isDragging = false;
    });

    // resize with bottom-right handle
    let isResizing = false, resizeOrigin = {x:0,y:0}, startSize = {w:0,h:0};
    handle.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      isResizing = true;
      resizeOrigin = {x: e.clientX, y: e.clientY};
      startSize = {w: el.offsetWidth, h: el.offsetHeight};
      handle.setPointerCapture(e.pointerId);
    });
    window.addEventListener('pointermove', (e) => {
      if (!isResizing) return;
      const dx = e.clientX - resizeOrigin.x;
      const dy = e.clientY - resizeOrigin.y;
      el.style.width = Math.max(20, startSize.w + dx) + 'px';
      el.style.height = Math.max(20, startSize.h + dy) + 'px';
    });
    window.addEventListener('pointerup', (e) => {
      isResizing = false;
    });

    // rotate
    let isRotating = false, rotateCenter = {x:0,y:0}, startAngle=0;
    rotateEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      isRotating = true;
      const rect = el.getBoundingClientRect();
      rotateCenter = {x: rect.left + rect.width/2, y: rect.top + rect.height/2};
      startAngle = getRotation(el);
      rotateEl.setPointerCapture(e.pointerId);
    });
    window.addEventListener('pointermove', (e) => {
      if (!isRotating) return;
      const angle = Math.atan2(e.clientY - rotateCenter.y, e.clientX - rotateCenter.x) * 180 / Math.PI;
      el.style.transform = `rotate(${angle + 90}deg)`; // offset for UI tuning
    });
    window.addEventListener('pointerup', (e) => {
      isRotating = false;
    });

    // delete on click if delete mode
    el.addEventListener('click', (e) => {
      if (deleteMode) {
        planner.removeChild(el);
      }
    });

    // delete with keyboard when selected
    el.tabIndex = 0;
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Delete') {
        el.remove();
      }
    });
  }

  function getRotation(el) {
    const st = window.getComputedStyle(el, null);
    const tr = st.getPropertyValue("transform");
    if (tr === 'none') return 0;
    const vals = tr.split('(')[1].split(')')[0].split(',');
    const a = vals[0], b = vals[1];
    const angle = Math.round(Math.atan2(b, a) * (180/Math.PI));
    return angle;
  }

  // toolbar add buttons
  toolbarButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const piece = btn.getAttribute('data-piece');
      createFurniture(piece, 40, 40);
    });
  });

  trashToggle.addEventListener('click', () => {
    deleteMode = !deleteMode;
    document.body.classList.toggle('trash-mode', deleteMode);
    trashToggle.textContent = deleteMode ? '🗑️ Delete Mode ON' : '🗑️ Toggle Delete Mode';
  });

  // Save details API
  document.getElementById('saveDetails').addEventListener('click', (e) => {
    e.preventDefault();
    const payload = {
      room_type: document.getElementById('roomType').value,
      dimensions: document.getElementById('dimensions').value,
      style: document.getElementById('style').value,
      budget: document.getElementById('budget').value || 0
    };
    fetch('/api/details/', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'X-CSRFToken': getCSRF()},
      body: JSON.stringify(payload)
    }).then(r => r.json()).then(data => {
      alert('Details saved');
    }).catch(err => {
      console.error(err);
      alert('Error saving details');
    });
  });

  // Upload image API (optional)
  document.getElementById('roomImage').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    fetch('/api/upload/', {
      method: 'POST',
      headers: {'X-CSRFToken': getCSRF()},
      body: fd
    }).then(r => r.json()).then(data => {
      alert('Image uploaded (id: ' + data.id + ')');
    }).catch(err => {
      console.error(err);
      alert('upload failed');
    });
  });
  document.getElementById('getSuggestion').addEventListener('click', (e) => {
  e.preventDefault();

  const payload = {
    room_type: document.getElementById('roomType').value,
    dimensions: document.getElementById('dimensions').value,
    style: document.getElementById('style').value,
    budget: document.getElementById('budget').value || 0
  };

  fetch('/api/design/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCSRF()
    },
    body: JSON.stringify(payload)
  })
  .then(r => r.json())
  .then(data => {
    const aiBox = document.getElementById('aiSuggestionText');
    const suggestion = data.suggestion || {};

    // 🧠 Update the suggestion panel
    aiBox.innerHTML = `
      <p><strong>Layout:</strong> ${suggestion.layout || 'N/A'}</p>
      <p><strong>Color Scheme:</strong> ${suggestion.colors || 'N/A'}</p>
      <p><strong>Decor:</strong> ${suggestion.decor || 'N/A'}</p>
      <p><strong>Budget Range:</strong> ${suggestion.budget_range || 'N/A'}</p>
      <p><strong>Design Tip:</strong> ${suggestion.design_tip || 'N/A'}</p>
      <p><em>${suggestion.note || ''}</em></p>
    `;

    // 🎨 Clear the planner and draw furniture layout (if any)
    const planner = document.getElementById('planner');
    while (planner.firstChild) planner.removeChild(planner.firstChild);

    const pieces = suggestion.furniture || [];

    if (pieces.length === 0 && suggestion.layout) {
      // Create mock furniture if GPT didn’t send coordinates
      console.log("No furniture data in response. Generating mock layout...");
      createFurniture("bed", 80, 60, 200, 120, 0);
      createFurniture("table", 160, 180, 80, 60, 0);
      createFurniture("chair", 300, 200, 60, 60, 0);
      createFurniture("lamp", 250, 50, 30, 30, 0);
    } else {
      // Render AI furniture layout
      pieces.forEach(p => {
        createFurniture(p.type, p.x, p.y, p.w, p.h, p.rotation);
      });
    }

    alert("AI suggestion loaded successfully!");
  })
  .catch(err => {
    console.error("AI fetch error:", err);
    alert("AI suggestion failed");
  });
});


  function getCSRF() {
    const cookies = document.cookie.split(';').map(c => c.trim());
    for (let c of cookies) {
      if (c.startsWith('csrftoken=')) return c.split('=')[1];
    }
    // fallback to meta
    const meta = document.querySelector('meta[name="csrf-token"]');
    return meta ? meta.content : '';
  }

  // Example: add a default sofa on load
  createFurniture('sofa', 40, 180, 200, 80, 0);

})();
