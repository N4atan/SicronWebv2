import "./Header.css";
import LogoComponent from "../../assets/icons/Logo.svg?react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faBars, faXmark, faUser, faHandHoldingHeart, faBriefcase, faCubes, faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import { useState, useRef, useEffect } from "react";
import Button from "../Button/Button";
import { useAuth } from "../../contexts/AuthContext";
import { UserRole, type User } from "../../interfaces";

type MenuLink = { to: string; label: string; icon: IconDefinition };

const NAV_LINKS = [
  { to: '/', label: 'Início' },
  { to: '/ongs', label: 'ONGs' },
  { to: '/participe', label: 'Participe' },
];

/** Links do menu do usuário, de acordo com o papel dele na plataforma. */
function getUserLinks(user: User): MenuLink[] {
  const links: MenuLink[] = [{ to: '/perfil/me', label: 'Meu Perfil', icon: faUser }];

  switch (user.role) {
    case UserRole.ADMIN:
      links.push({ to: '/dashboard/admin', label: 'Painel Admin', icon: faCubes });
      break;
    case UserRole.NGO_MANAGER:
      links.push({ to: '/dashboard/ong', label: 'Painel da ONG', icon: faHandHoldingHeart });
      break;
    case UserRole.SUPPLIER_MANAGER:
      links.push({ to: '/dashboard/supplier', label: 'Painel do Fornecedor', icon: faBriefcase });
      break;
    case UserRole.USER:
      // Usuário comum pode solicitar o cadastro de uma ONG ou de uma empresa.
      links.push({ to: '/cadastro/ong', label: 'Cadastrar ONG', icon: faHandHoldingHeart });
      links.push({ to: '/cadastro/supplier', label: 'Cadastrar Empresa', icon: faBriefcase });
      break;
  }

  return links;
}

export default function Header() {
  const [menuIsOpen, setMenuIsOpen] = useState(false);       // menu mobile
  const [userMenuOpen, setUserMenuOpen] = useState(false);   // dropdown do usuário (desktop)

  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fecha o dropdown do usuário ao clicar fora dele
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const closeMenus = () => {
    setUserMenuOpen(false);
    setMenuIsOpen(false);
  };

  const handleLogout = async () => {
    closeMenus();
    await signOut();
    navigate('/');
  };

  const userLinks = user ? getUserLinks(user) : [];

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo-area" onClick={closeMenus} aria-label="SICRON - página inicial">
          <div className="logo-icon">
            <LogoComponent />
          </div>
          <span className="logo-text">SICRON</span>
        </Link>

        <nav className="desktop-nav" aria-label="Navegação principal">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end className="nav-link">
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          {user ? (
            <div className="user-menu-wrapper" ref={dropdownRef}>
              <button
                className={`user-hamburger-btn ${userMenuOpen ? 'active' : ''}`}
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                aria-label="Menu do usuário"
                aria-expanded={userMenuOpen}
              >
                <FontAwesomeIcon icon={userMenuOpen ? faXmark : faBars} />
              </button>

              {userMenuOpen && (
                <div className="user-dropdown-menu">
                  <div className="dropdown-header">
                    <span className="user-name">Olá, <strong>{user.username || 'Usuário'}</strong></span>
                  </div>

                  <ul className="dropdown-list">
                    {userLinks.map((link) => (
                      <li key={link.to}>
                        <Link to={link.to} onClick={closeMenus} className="dropdown-item">
                          <FontAwesomeIcon icon={link.icon} className="icon-width" />
                          {link.label}
                        </Link>
                      </li>
                    ))}

                    <hr className="dropdown-divider" />
                    <li>
                      <button onClick={handleLogout} className="dropdown-item logout-item">
                        <FontAwesomeIcon icon={faRightFromBracket} className="icon-width" />
                        Sair
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="desktop-only-action">
              <Button
                text="Entrar"
                variant="secondary"
                style={{ width: "100px" }}
                onClick={() => navigate('/entrar')}
              />
            </div>
          )}

          <button
            className="mobile-toggle"
            onClick={() => setMenuIsOpen(!menuIsOpen)}
            aria-label={menuIsOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuIsOpen}
          >
            <FontAwesomeIcon icon={menuIsOpen ? faXmark : faBars} />
          </button>
        </div>
      </div>

      {/* MENU MOBILE */}
      <div className={`mobile-menu ${menuIsOpen ? 'open' : ''}`}>
        <nav aria-label="Navegação mobile">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="mobile-nav-link" onClick={closeMenus}>
              {link.label}
            </Link>
          ))}

          <div className="mobile-actions">
            {user ? (
              <>
                {userLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={closeMenus}
                    className="mobile-nav-link"
                    style={{ fontSize: '1rem', color: '#666' }}
                  >
                    <FontAwesomeIcon icon={link.icon} style={{ marginRight: '8px' }} />
                    {link.label}
                  </Link>
                ))}
                <button
                  onClick={handleLogout}
                  className="mobile-nav-link"
                  style={{ color: '#d32f2f', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', width: '100%' }}
                >
                  Sair
                </button>
              </>
            ) : (
              <Link to="/entrar" className="mobile-nav-link" onClick={closeMenus}>Entrar</Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
