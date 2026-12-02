import { useState } from 'react'
import './ResponsiveUI.css'

const properties = [
  {
    id: 1,
    name: 'Modern Apartment',
    location: 'Kahawa West, Nairobi',
    searchLocation: 'nairobi kahawa west',
    type: 'Apartment',
    price: '15,000',
    image: 'image-one',
  },
  {
    id: 2,
    name: 'Cozy Bedsitter',
    location: 'Roysambu, Nairobi',
    searchLocation: 'nairobi roysambu',
    type: 'Bedsitter',
    price: '8,000',
    image: 'image-two',
  },
  {
    id: 3,
    name: 'Family Rental House',
    location: 'Ruiru, Kiambu',
    searchLocation: 'kiambu ruiru',
    type: 'House',
    price: '25,000',
    image: 'image-three',
  },
]

function ResponsiveUI() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [location, setLocation] = useState('')
  const [type, setType] = useState('all')
  const [searched, setSearched] = useState(false)

  const filteredProperties = properties.filter((property) => {
    const normalizedSearch = location.trim().toLowerCase()
    const searchableText =
      `${property.searchLocation} ${property.name} ${property.location}`.toLowerCase()
    const matchesLocation =
      normalizedSearch === '' || searchableText.includes(normalizedSearch)
    const matchesType = type === 'all' || property.type === type

    return matchesLocation && matchesType
  })
  const visibleProperties = searched ? filteredProperties : properties

  function handleSearch(event) {
    event.preventDefault()
    setSearched(true)
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  function handleMenuKeyDown(event) {
    if (event.key === 'Escape') {
      closeMenu()
    }
  }

  return (
    <div className="rentsmart-app">
      <header className="header">
        <nav className="navbar container" aria-label="Primary navigation">
          <a href="#home" className="logo" onClick={closeMenu}>
            Rent<span>Smart</span>
          </a>

          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="rentSmartNav"
            onClick={() => setMenuOpen((isOpen) => !isOpen)}
            onKeyDown={handleMenuKeyDown}
          >
            <span aria-hidden="true"></span>
            <span aria-hidden="true"></span>
            <span aria-hidden="true"></span>
          </button>

          <div
            className={`nav-links ${menuOpen ? 'active' : ''}`}
            id="rentSmartNav"
            onKeyDown={handleMenuKeyDown}
          >
            <a href="#home" onClick={closeMenu}>Home</a>
            <a href="#properties" onClick={closeMenu}>Find Houses</a>
            <a href="#about" onClick={closeMenu}>About</a>
            <a href="#contact" onClick={closeMenu}>Contact</a>
            <a href="#properties" className="nav-button" onClick={closeMenu}>
              Explore Homes
            </a>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero" id="home" aria-labelledby="home-title">
          <div className="container hero-content">
            <p className="eyebrow">WELCOME TO RENTSMART</p>
            <h1 id="home-title">
              Find a Home.<br />
              <span>Manage with Ease.</span>
            </h1>
            <p className="hero-description">
              Discover rental homes that match your needs,
              preferred location and budget.
            </p>
            <a href="#properties" className="primary-button">
              Explore Properties
            </a>
          </div>
        </section>

        <section className="search-section container" aria-labelledby="search-title">
          <div className="search-heading">
            <h2 id="search-title">Find Your Next Home</h2>
            <p>Start your search for a comfortable place to live.</p>
          </div>

          <form
            className="search-form"
            onSubmit={handleSearch}
            aria-label="Search rental properties"
          >
            <label htmlFor="property-location">
              Location
              <input
                id="property-location"
                type="text"
                placeholder="Enter preferred location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
              />
            </label>

            <label htmlFor="property-type">
              Property Type
              <select
                id="property-type"
                value={type}
                onChange={(event) => setType(event.target.value)}
              >
                <option value="all">All properties</option>
                <option value="Apartment">Apartment</option>
                <option value="Bedsitter">Bedsitter</option>
                <option value="House">House</option>
              </select>
            </label>

            <button type="submit" className="primary-button">
              Search Homes
            </button>
          </form>
        </section>

        <section
          className="properties-section container"
          id="properties"
          aria-labelledby="properties-title"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">EXPLORE RENTALS</p>
              <h2 id="properties-title">Featured Properties</h2>
              <p>Explore some available rental options.</p>
            </div>
          </div>

          <div className="property-grid">
            {visibleProperties.map((property) => (
              <article className="property-card" key={property.id}>
                <div
                  className={`property-image ${property.image}`}
                  role="img"
                  aria-label={`${property.name} property illustration`}
                >
                  <span className="property-tag">{property.type}</span>
                </div>

                <div className="property-info">
                  <h3>{property.name}</h3>
                  <p className="property-location">{property.location}</p>

                  <div className="property-bottom">
                    <strong>
                      KSh {property.price} <small>/ month</small>
                    </strong>
                    <a href="#contact" aria-label={`Contact us about ${property.name}`}>
                      View Details
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <p className="no-results" role="status" aria-live="polite" aria-atomic="true">
            {searched
              ? visibleProperties.length === 0
                ? 'No matching properties found. Try another search.'
                : `${visibleProperties.length} ${visibleProperties.length === 1 ? 'property' : 'properties'} found.`
              : ''}
          </p>
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="container about-content">
            <div>
              <p className="eyebrow">ABOUT RENTSMART</p>
              <h2 id="about-title">Making House Hunting Easier</h2>
            </div>
            <p>
              RentSmart is designed to make finding rental properties
              easier. Explore available options, compare prices and
              discover a home that suits your lifestyle.
            </p>
          </div>
        </section>

        <section className="contact-section container" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Ready to Find Your Home?</h2>
          <p>Start exploring rental options with RentSmart.</p>
          <a href="#properties" className="primary-button">
            Browse Properties
          </a>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <a href="#home" className="logo footer-logo" onClick={closeMenu}>
              Rent<span>Smart</span>
            </a>
            <p>Find a Home. Manage with Ease.</p>
          </div>

          <div>
            <h3>Quick Links</h3>
            <a href="#home">Home</a>
            <a href="#properties">Find Houses</a>
            <a href="#about">About Us</a>
          </div>

          <div>
            <h3>Support</h3>
            <a href="#contact">Contact</a>
            <a href="#properties">Explore Homes</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            &copy; {new Date().getFullYear()} RentSmart. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default ResponsiveUI
