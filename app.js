document.addEventListener('DOMContentLoaded', () => {
    let editorials = [];
    
    // DOM Elements
    const resultsList = document.getElementById('results-list');
    const resultsCount = document.getElementById('results-count');
    const mainSearch = document.getElementById('main-search');
    const bgSearch = document.getElementById('search-background');
    const evidenceSearch = document.getElementById('search-evidence');
    const argSearch = document.getElementById('search-argument');
    const factSearch = document.getElementById('search-fact');
    
    const modal = document.getElementById('editorial-modal');
    const modalBody = document.getElementById('modal-body');
    const closeBtn = document.querySelector('.close-button');

    // Fetch and Load XML Data
    fetch('editor.xml')
        .then(response => response.text())
        .then(str => new window.DOMParser().parseFromString(str, "text/xml"))
        .then(data => {
            const items = data.querySelectorAll('editorial');
            editorials = Array.from(items).map(item => ({
                id: item.getAttribute('id'),
                title: item.querySelector('title').textContent,
                author: item.querySelector('author').textContent,
                date: item.querySelector('date').textContent,
                structure: {
                    background: item.querySelector('background').textContent,
                    evidence: item.querySelector('evidence').textContent,
                    argument: item.querySelector('argument').textContent,
                    fact: item.querySelector('fact').textContent
                }
            }));
            displayResults(editorials);
        })
        .catch(err => {
            console.error('Error loading XML:', err);
            resultsCount.textContent = '데이터를 불러오는 데 실패했습니다.';
        });

    // Search Logic
    const filterEditorials = () => {
        const query = mainSearch.value.toLowerCase();
        const bgQuery = bgSearch.value.toLowerCase();
        const evQuery = evidenceSearch.value.toLowerCase();
        const arQuery = argSearch.value.toLowerCase();
        const faQuery = factSearch.value.toLowerCase();

        const filtered = editorials.filter(ed => {
            const matchesMain = ed.title.toLowerCase().includes(query) || 
                              ed.author.toLowerCase().includes(query) ||
                              ed.structure.background.toLowerCase().includes(query) ||
                              ed.structure.evidence.toLowerCase().includes(query) ||
                              ed.structure.argument.toLowerCase().includes(query) ||
                              ed.structure.fact.toLowerCase().includes(query);
            
            const matchesBg = ed.structure.background.toLowerCase().includes(bgQuery);
            const matchesEv = ed.structure.evidence.toLowerCase().includes(evQuery);
            const matchesAr = ed.structure.argument.toLowerCase().includes(arQuery);
            const matchesFa = ed.structure.fact.toLowerCase().includes(faQuery);

            return matchesMain && matchesBg && matchesEv && matchesAr && matchesFa;
        });

        displayResults(filtered);
    };

    // Event Listeners
    [mainSearch, bgSearch, evidenceSearch, argSearch, factSearch].forEach(input => {
        input.addEventListener('input', filterEditorials);
    });

    // Display Results
    function displayResults(data) {
        resultsList.innerHTML = '';
        resultsCount.textContent = `총 ${data.length}건의 사설이 검색되었습니다.`;

        data.forEach(ed => {
            const card = document.createElement('div');
            card.className = 'editorial-card';
            card.innerHTML = `
                <h3>${ed.title}</h3>
                <div class="editorial-meta">
                    <span>👤 ${ed.author}</span>
                    <span>📅 ${ed.date}</span>
                </div>
            `;
            card.onclick = () => showDetail(ed);
            resultsList.appendChild(card);
        });
    }

    // Modal Display
    function showDetail(ed) {
        modalBody.innerHTML = `
            <div class="modal-meta">
                <h2>${ed.title}</h2>
                <p>${ed.author} | ${ed.date}</p>
            </div>
            <div class="structure-item">
                <h4>📍 배경</h4>
                <p>${ed.structure.background}</p>
            </div>
            <div class="structure-item">
                <h4>📊 근거</h4>
                <p>${ed.structure.evidence}</p>
            </div>
            <div class="structure-item">
                <h4>💡 주장</h4>
                <p>${ed.structure.argument}</p>
            </div>
            <div class="structure-item">
                <h4>✅ 사실</h4>
                <p>${ed.structure.fact}</p>
            </div>
        `;
        modal.style.display = 'block';
    }

    // Modal Close
    closeBtn.onclick = () => modal.style.display = 'none';
    window.onclick = (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    };
});
