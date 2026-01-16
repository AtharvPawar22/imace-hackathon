const API_BASE_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:5002'
    : '';

const technologies = [
    'Python', 'JavaScript', 'Golang', 'C++', 'React', 'Java', 'Neo4j', 'PHP', 'SQL', 'Rust', 'HTML', 'CSS',
    'TypeScript', 'Vue.js', 'Angular', 'Node.js', 'Express', 'Django', 'Flask', 'Spring Boot',
    'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'Azure',
    'Git', 'GraphQL', 'REST API', 'TailwindCSS', 'Bootstrap', 'Sass', 'Webpack', 'Vite',
    'Next.js', 'Nuxt.js', 'Svelte', 'Laravel', 'Ruby on Rails', 'C#', '.NET', 'Swift',
    'Kotlin', 'Flutter', 'React Native', 'Unity', 'Unreal Engine', 'Blender'
];

let scene, camera, renderer, meshes = [];

function init3D() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const geometries = [
        new THREE.TetrahedronGeometry(1),
        new THREE.OctahedronGeometry(1),
        new THREE.IcosahedronGeometry(1),
        new THREE.DodecahedronGeometry(1),
        new THREE.TorusGeometry(1, 0.3, 8, 16)
    ];

    const materials = [
        new THREE.MeshBasicMaterial({ color: 0x6366f1, wireframe: true, transparent: true, opacity: 0.6 }),
        new THREE.MeshStandardMaterial({ color: 0x6366f1, metalness: 0.5, roughness: 0.4, transparent: true, opacity: 0.7 }),
        new THREE.MeshBasicMaterial({ color: 0x8b5cf6, wireframe: true, transparent: true, opacity: 0.6 }),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true, transparent: true, opacity: 0.6 }),
        new THREE.MeshBasicMaterial({ color: 0x10b981, wireframe: true, transparent: true, opacity: 0.6 }),
        new THREE.MeshBasicMaterial({ color: 0xef4444, wireframe: true, transparent: true, opacity: 0.6 })
    ];

    for (let i = 0; i < 40; i++) {
        const geometry = geometries[Math.floor(Math.random() * geometries.length)];
        const material = materials[Math.floor(Math.random() * materials.length)];
        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.x = (Math.random() - 0.5) * 150;
        mesh.position.y = (Math.random() - 0.5) * 80;
        mesh.position.z = (Math.random() - 0.5) * 80;

        mesh.rotation.x = Math.random() * Math.PI;
        mesh.rotation.y = Math.random() * Math.PI;
        mesh.rotation.z = Math.random() * Math.PI;

        const scale = Math.random() * 0.5 + 0.5;
        mesh.scale.set(scale, scale, scale);

        scene.add(mesh);
        meshes.push(mesh);
    }

    camera.position.z = 50;
    animate3D();
}

function animate3D() {
    requestAnimationFrame(animate3D);

    meshes.forEach((mesh, index) => {
        mesh.rotation.x += 0.003 + (index % 3) * 0.001;
        mesh.rotation.y += 0.003 + (index % 3) * 0.001;
        mesh.rotation.z += 0.002;

        mesh.position.y += Math.sin(Date.now() * 0.001 + index) * 0.008;
        mesh.position.x += Math.cos(Date.now() * 0.0008 + index) * 0.005;
    });

    camera.position.x = Math.sin(Date.now() * 0.0002) * 5;
    camera.position.y = Math.cos(Date.now() * 0.0003) * 3;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
}

// Initialize components when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    init3D();

    const techInput = document.getElementById('techInput');
    const autocompleteDropdown = document.getElementById('autocompleteDropdown');
    const techTags = document.getElementById('techTags');
    const generateBtn = document.getElementById('generateBtn');
    const btnText = document.getElementById('btnText');
    const btnLoading = document.getElementById('btnLoading');
    const resultsSection = document.getElementById('resultsSection');
    const errorContainer = document.getElementById('errorContainer');
    const addTechBtn = document.getElementById('addTechBtn');

    // Modal Elements
    const projectModal = document.getElementById('projectModal');
    const modalContent = document.getElementById('modalContent');
    const closeModal = document.getElementById('closeModal');

    let selectedTechs = [];
    let highlightedIndex = -1;
    let filteredTechs = [];

    // Global handles for functions called from HTML or other places
    window.removeTech = (index) => {
        selectedTechs.splice(index, 1);
        updateTechTags();
        updateGenerateButton();
    };

    function getTechIconClass(tech) {
        const techLower = tech.toLowerCase().replace(/[.\s-]/g, '');
        const iconMap = {
            'python': 'python', 'javascript': 'javascript', 'typescript': 'typescript', 'golang': 'golang',
            'go': 'go', 'c++': 'cplusplus', 'react': 'react', 'java': 'java', 'neo4j': 'neo4j', 'php': 'php',
            'sql': 'sql', 'rust': 'rust', 'html': 'html', 'css': 'css', 'vuejs': 'vuejs', 'vue.js': 'vuejs',
            'angular': 'angular', 'nodejs': 'nodejs', 'node.js': 'nodejs', 'express': 'express', 'django': 'django',
            'flask': 'flask', 'springboot': 'spring', 'spring boot': 'spring', 'mongodb': 'mongodb',
            'postgresql': 'postgresql', 'mysql': 'mysql', 'redis': 'redis', 'docker': 'docker',
            'kubernetes': 'kubernetes', 'aws': 'aws', 'azure': 'azure', 'git': 'git', 'graphql': 'graphql',
            'restapi': 'restapi', 'rest api': 'restapi', 'tailwindcss': 'tailwindcss', 'bootstrap': 'bootstrap',
            'sass': 'sass', 'webpack': 'webpack', 'vite': 'vite', 'nextjs': 'nextjs', 'next.js': 'nextjs',
            'nuxtjs': 'nuxtjs', 'nuxt.js': 'nuxtjs', 'svelte': 'svelte', 'laravel': 'laravel',
            'rubyonrails': 'rails', 'ruby on rails': 'rails', 'c#': 'csharp', '.net': 'dotnet',
            'swift': 'swift', 'kotlin': 'kotlin', 'flutter': 'flutter', 'reactnative': 'reactnative',
            'react native': 'reactnative', 'unity': 'unity', 'unrealengine': 'unreal', 'unreal engine': 'unreal',
            'blender': 'blender'
        };
        return iconMap[techLower] || 'default';
    }

    function filterTechnologies(query) {
        if (!query) return [];
        return technologies.filter(tech =>
            tech.toLowerCase().includes(query.toLowerCase()) &&
            !selectedTechs.some(selected => selected.toLowerCase() === tech.toLowerCase())
        );
    }

    function showAutocomplete(techs) {
        if (techs.length === 0) {
            autocompleteDropdown.classList.remove('show');
            return;
        }

        autocompleteDropdown.innerHTML = techs.map((tech, index) => {
            const isSelected = selectedTechs.some(selected => selected.toLowerCase() === tech.toLowerCase());
            const iconClass = getTechIconClass(tech);
            return `<div class="autocomplete-item ${isSelected ? 'already-selected' : ''}" data-tech="${tech}" data-index="${index}">
                <div class="tech-icon ${iconClass}"></div>
                ${tech}
            </div>`;
        }).join('');

        autocompleteDropdown.classList.add('show');
        highlightedIndex = -1;
    }

    function hideAutocomplete() {
        autocompleteDropdown.classList.remove('show');
        highlightedIndex = -1;
    }

    function highlightItem(index) {
        const items = autocompleteDropdown.querySelectorAll('.autocomplete-item');
        items.forEach(item => item.classList.remove('highlighted'));

        if (index >= 0 && index < items.length) {
            items[index].classList.add('highlighted');
            highlightedIndex = index;
        }
    }

    function selectTech(tech) {
        if (!selectedTechs.some(t => t.toLowerCase() === tech.toLowerCase())) {
            selectedTechs.push(tech);
            updateTechTags();
            updateGenerateButton();
            clearError();

            if (window.va) {
                window.va('track', 'Tech Added', { tech: tech, source: 'autocomplete' });
            }
        }
        techInput.value = '';
        hideAutocomplete();
        updateAddButton();
    }

    function addTech() {
        const tech = techInput.value.trim();
        if (tech && !selectedTechs.some(t => t.toLowerCase() === tech.toLowerCase())) {
            selectedTechs.push(tech);
            updateTechTags();
            techInput.value = '';
            updateGenerateButton();
            updateAddButton();
            clearError();
            hideAutocomplete();

            if (window.va) {
                window.va('track', 'Tech Added', { tech: tech, source: 'input' });
            }
        }
    }

    function updateTechTags() {
        if (selectedTechs.length === 0) {
            techTags.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🚀</div>
                    <p>Add your first technology to begin</p>
                </div>
            `;
        } else {
            techTags.innerHTML = selectedTechs.map((tech, index) => {
                const iconClass = getTechIconClass(tech);
                return `<div class="tech-tag">
                    <div class="tech-icon ${iconClass}"></div>
                    ${tech}
                    <button class="remove-tag" onclick="removeTech(${index})">×</button>
                </div>`;
            }).join('');
        }
    }

    function updateGenerateButton() {
        generateBtn.disabled = selectedTechs.length === 0;
    }

    function updateAddButton() {
        const tech = techInput.value.trim();
        addTechBtn.disabled = !tech || selectedTechs.some(t => t.toLowerCase() === tech.toLowerCase());
    }

    function showError(message) {
        errorContainer.innerHTML = `<div class="error-message">${message}</div>`;
    }

    function clearError() {
        errorContainer.innerHTML = '';
    }

    async function generateProjects() {
        btnText.style.display = 'none';
        btnLoading.style.display = 'block';
        generateBtn.disabled = true;
        clearError();

        if (window.va) {
            window.va('track', 'Projects Generated', {
                techCount: selectedTechs.length,
                technologies: selectedTechs.join(', ')
            });
        }

        try {
            const response = await fetch(`${API_BASE_URL}/api/projects`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tech_stack: selectedTechs })
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            if (data.error) throw new Error(data.error);

            displayResults(data);
            resultsSection.classList.add('show');

            setTimeout(() => {
                resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 400);

        } catch (error) {
            console.error('Error:', error);
            showError(`Failed to generate projects: ${error.message}`);
            if (window.va) window.va('track', 'Generation Error', { error: error.message });
        } finally {
            btnText.style.display = 'block';
            btnLoading.style.display = 'none';
            generateBtn.disabled = selectedTechs.length === 0;
        }
    }

    function displayResults(data) {
        const container = document.getElementById('allProjects');
        const filterSection = document.getElementById('filterSection');
        const isAI = data.ai_generated;

        const difficulties = [
            { key: 'easy', title: 'Level 1', subtitle: 'Perfect for getting started', projects: data.easy },
            { key: 'moderate', title: 'Level 2', subtitle: 'Ready to level up', projects: data.moderate },
            { key: 'difficult', title: 'Level 3', subtitle: 'Push your limits', projects: data.difficult }
        ];

        container.innerHTML = difficulties.map(diff => {
            if (!diff.projects || diff.projects.length === 0) {
                return `
                    <div class="difficulty-group" data-difficulty="${diff.key}">
                        <div class="difficulty-header">
                            <h3 class="difficulty-title">${diff.title}</h3>
                            <p class="difficulty-subtitle">${diff.subtitle}</p>
                        </div>
                        <div class="empty-projects">No matching projects found for this difficulty level.</div>
                    </div>
                `;
            }

            return `
                <div class="difficulty-group" data-difficulty="${diff.key}">
                    <div class="difficulty-header">
                        <h3 class="difficulty-title">${diff.title}</h3>
                        <p class="difficulty-subtitle">${diff.subtitle}</p>
                    </div>
                    <div class="projects-list">
                        ${diff.projects.map(project => `
                            <div class="project-card" onclick="openProjectDetails('${project.title.replace(/'/g, "\\'")}', '${project.description.replace(/'/g, "\\'")}', ${JSON.stringify(project.tech).replace(/"/g, '&quot;')})">
                                <div class="source-badge ${isAI ? 'source-ai' : 'source-curated'}">
                                    ${isAI ? '✨ AI Generated' : '📚 Curated'}
                                </div>
                                <h4 class="project-title">${project.title}</h4>
                                <p class="project-description">${project.description}</p>
                                
                                ${project.funFactor ? `
                                    <div class="project-meta-info">
                                        <span class="meta-item">🎮 ${project.funFactor}</span>
                                    </div>
                                ` : ''}

                                <div class="project-tech">
                                    ${project.tech.map(tech => {
                const isMatching = project.matching_tech && project.matching_tech.includes(tech);
                return `<span class="tech-badge ${isMatching ? 'highlight' : ''}">${tech}</span>`;
            }).join('')}
                                </div>

                                ${project.estimatedHours ? `
                                    <div class="project-card-footer">
                                        <span class="est-time">⏱️ ${project.estimatedHours}h estimate</span>
                                    </div>
                                ` : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }).join('');

        filterSection.classList.add('show');
        initializeFilters();
        setActiveFilter('all');
        filterProjects('all');
    }

    // Modal Functions
    window.openProjectDetails = async (title, description, tech) => {
        projectModal.classList.add('show');
        document.body.style.overflow = 'hidden';

        modalContent.innerHTML = `
            <div class="modal-loading">
                <div class="loading-spinner"></div>
                <p>Generating your step-by-step roadmap...</p>
            </div>
        `;

        try {
            const response = await fetch(`${API_BASE_URL}/api/project-details`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, description, tech_stack: tech })
            });

            if (!response.ok) throw new Error('API server unreachable');
            const details = await response.json();
            renderProjectDetails(title, details, tech);

            // Track event in Firebase/Vercel
            if (window.firebase && firebase.analytics) {
                firebase.analytics().logEvent('project_viewed', { title });
            }
        } catch (error) {
            console.error('Error fetching project details:', error);
            // Fallback template if server/API is down entirely
            renderProjectDetails(title, {
                overview: `Build a custom ${title}. ${description}`,
                buildSteps: [
                    { title: "Initialize Project", description: `Set up your development environment for ${tech.join(', ')}.` },
                    { title: "Functional Core", description: "Implement the main logic and core features of the application." },
                    { title: "Visual Polish", description: "Apply advanced styles and smooth transitions to create a premium feel." },
                    { title: "Testing & Deployment", description: "Test your application thoroughly and deploy it to a live environment." }
                ],
                skillsLearned: [...tech, "Problem Solving", "UI/UX"],
                timeBreakdown: { "Estimated": "12-20 hours" },
                resources: [{ label: "Official Documentation", url: "https://developer.mozilla.org" }]
            }, tech);
        }
    };

    function renderProjectDetails(title, details, tech) {
        modalContent.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2 class="modal-title">${title}</h2>
                    <p class="step-desc-text">${details.overview || 'A comprehensive guide to building this project.'}</p>
                </div>
                
                <div class="modal-section">
                    <h3 class="modal-section-title">Step-by-Step Guide</h3>
                    <div class="build-steps">
                        ${details.buildSteps.map((step, i) => `
                            <div class="step-item">
                                <div class="step-number-circle">${i + 1}</div>
                                <div class="step-content">
                                    <span class="step-title-text">${step.title}</span>
                                    <p class="step-desc-text">${step.description}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="modal-section">
                    <h3 class="modal-section-title">Time & Skills</h3>
                    <div class="skills-grid">
                        ${details.skillsLearned.map(skill => `<span class="skill-chip">${skill}</span>`).join('')}
                    </div>
                    
                    <div class="meta-metrics">
                        ${Object.entries(details.timeBreakdown).map(([label, value]) => `
                            <div class="metric-card">
                                <div class="metric-label">${label}</div>
                                <div class="metric-value">${value}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                ${details.resources && details.resources.length > 0 ? `
                    <div class="modal-section">
                        <h3 class="modal-section-title">Helpful Resources</h3>
                        ${details.resources.map(res => `
                            <a href="${res.url}" target="_blank" class="resource-link">
                                🔗 ${res.label}
                            </a>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    closeModal.addEventListener('click', () => {
        projectModal.classList.remove('show');
        document.body.style.overflow = '';
    });

    window.addEventListener('click', (e) => {
        if (e.target === projectModal) {
            projectModal.classList.remove('show');
            document.body.style.overflow = '';
        }
    });

    function initializeFilters() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            // Remove existing listeners if any
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);

            newBtn.addEventListener('click', () => {
                const filter = newBtn.dataset.filter;
                setActiveFilter(filter);
                filterProjects(filter);
                if (window.va) window.va('track', 'Filter Used', { filter: filter });
            });
        });
    }

    function setActiveFilter(filter) {
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
    }

    function filterProjects(filter) {
        const difficultyGroups = document.querySelectorAll('.difficulty-group');
        difficultyGroups.forEach(group => {
            const groupFilter = group.dataset.difficulty;
            if (filter === 'all' || filter === groupFilter) {
                group.classList.remove('hidden');
            } else {
                group.classList.add('hidden');
            }
        });
    }

    // Event Listeners
    techInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        filteredTechs = filterTechnologies(query);
        showAutocomplete(filteredTechs);
        updateAddButton();
    });

    techInput.addEventListener('keydown', (e) => {
        const items = autocompleteDropdown.querySelectorAll('.autocomplete-item:not(.already-selected)');
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (highlightedIndex < items.length - 1) highlightItem(highlightedIndex + 1);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (highlightedIndex > 0) highlightItem(highlightedIndex - 1);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (highlightedIndex >= 0 && items[highlightedIndex]) {
                selectTech(items[highlightedIndex].dataset.tech);
            } else {
                addTech();
            }
        } else if (e.key === 'Escape') {
            hideAutocomplete();
        }
    });

    techInput.addEventListener('blur', () => {
        setTimeout(() => {
            if (!autocompleteDropdown.contains(document.activeElement)) hideAutocomplete();
        }, 150);
    });

    autocompleteDropdown.addEventListener('click', (e) => {
        const item = e.target.closest('.autocomplete-item');
        if (item && !item.classList.contains('already-selected')) {
            selectTech(item.dataset.tech);
        }
    });

    autocompleteDropdown.addEventListener('mouseover', (e) => {
        const item = e.target.closest('.autocomplete-item');
        if (item && !item.classList.contains('already-selected')) {
            highlightItem(parseInt(item.dataset.index));
        }
    });

    document.addEventListener('click', (e) => {
        if (!techInput.contains(e.target) && !autocompleteDropdown.contains(e.target)) hideAutocomplete();
    });

    generateBtn.addEventListener('click', generateProjects);
    addTechBtn.addEventListener('click', addTech);

    window.addEventListener('resize', () => {
        if (camera && renderer) {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }
    });

    window.addEventListener('scroll', () => {
        const nav = document.getElementById('nav');
        if (nav && window.scrollY > 100) {
            nav.classList.add('scrolled');
        } else if (nav) {
            nav.classList.remove('scrolled');
        }
    });

    document.querySelector('.cta-button').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('why').scrollIntoView({ behavior: 'smooth' });
        if (window.va) window.va('track', 'CTA Clicked');
    });

    async function testAPIConnection() {
        try {
            const response = await fetch(`${API_BASE_URL}/api/health`);
            if (response.ok) console.log('✅ API connection successful');
            else console.warn('⚠️ API health check failed');
        } catch (error) {
            console.warn('⚠️ API connection failed:', error.message);
        }
    }

    testAPIConnection();
    updateAddButton();
});
