(() => {
    const root = document.documentElement;
    const search = document.querySelector('#project-search');
    const results = document.querySelector('#project-results');
    const categories = [...document.querySelectorAll('[data-project-category]')];
    const filterButtons = [...document.querySelectorAll('[data-project-filter]')];

    if (search && results && categories.length && filterButtons.length) {
        root.classList.add('js-enhanced');

        const projects = categories.flatMap(category => [...category.querySelectorAll('.project')]);
        let activeFilter = 'all';

        const updateProjects = () => {
            const query = search.value.trim().toLocaleLowerCase();
            let visibleCount = 0;

            categories.forEach(category => {
                let categoryCount = 0;
                const categoryMatches = activeFilter === 'all' || category.dataset.projectCategory === activeFilter;

                category.querySelectorAll('.project').forEach(project => {
                    const matches = categoryMatches && (!query || project.textContent.toLocaleLowerCase().includes(query));
                    project.hidden = !matches;
                    if (matches) {
                        categoryCount += 1;
                        visibleCount += 1;
                    }
                });

                category.hidden = categoryCount === 0;
            });

            results.textContent = visibleCount === projects.length
                ? `${visibleCount} projects shown`
                : `${visibleCount} of ${projects.length} projects shown`;
        };

        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                activeFilter = button.dataset.projectFilter;
                filterButtons.forEach(option => {
                    option.setAttribute('aria-pressed', String(option === button));
                });
                updateProjects();
            });
        });

        search.addEventListener('input', updateProjects);
        search.addEventListener('keydown', event => {
            if (event.key === 'Escape' && search.value) {
                search.value = '';
                updateProjects();
            }
        });

        updateProjects();
    }

    const navLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];
    const sections = navLinks
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    const setCurrentSection = id => {
        navLinks.forEach(link => {
            if (link.hash === `#${id}`) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    };

    navLinks.forEach(link => {
        link.addEventListener('click', () => setCurrentSection(link.hash.slice(1)));
    });

    const initialSection = window.location.hash
        ? document.querySelector(window.location.hash) || sections[0]
        : sections[0];
    if (initialSection) {
        setCurrentSection(initialSection.id);
    }

    if ('IntersectionObserver' in window) {
        const sectionObserver = new IntersectionObserver(entries => {
            const visible = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

            if (visible.length) {
                setCurrentSection(visible[0].target.id);
            }
        }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 });

        sections.forEach(section => sectionObserver.observe(section));
    }
})();
