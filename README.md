# MediSync

MediSync est une application web de gestion de clinique médicale. Elle réunit dans une même plateforme les rendez-vous, les dossiers médicaux, les ordonnances et l'administration, avec un espace dédié à chaque rôle : **patient**, **médecin**, **secrétaire** et **administrateur**.

![Page d'accueil de MediSync](docs/screenshots/accueil.png)

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Architecture](#architecture)
- [Fonctionnement](#fonctionnement)
- [Modèle de données](#modèle-de-données)
- [Captures d'écran](#captures-décran)
- [Installation](#installation)
- [Comptes de test](#comptes-de-test)
- [API REST](#api-rest)
- [Structure du projet](#structure-du-projet)
- [Limites actuelles](#limites-actuelles)

## Fonctionnalités

| Rôle | Ce qu'il peut faire |
| --- | --- |
| **Patient** | Créer un compte, réserver un créneau, modifier un rendez-vous non confirmé, consulter son dossier médical et ses ordonnances, activer la double authentification (2FA) |
| **Médecin** | Consulter son planning (jour, semaine, mois), confirmer ou annuler un rendez-vous, voir le dossier de ses patients, rédiger comptes rendus et prescriptions |
| **Secrétaire** | Créer des patients, gérer les rendez-vous de tous les médecins, établir des factures et des feuilles de soins |
| **Administrateur** | Gérer les comptes du personnel, voir les indicateurs généraux, consulter le journal d'audit |

Certains écrans affichent encore des données de démonstration : voir [Limites actuelles](#limites-actuelles).

## Architecture

```mermaid
flowchart TB
    U["Navigateur<br/>Patient, Médecin,<br/>Secrétaire, Admin"]

    subgraph FE["Frontend : Angular 21 (port 4200)"]
        G["Guards<br/>connexion et rôle"]
        P["Pages par rôle"]
        S["Services HTTP"]
        I["Intercepteur JWT"]
        G --> P --> S --> I
    end

    subgraph BE["Backend : Spring Boot 3.3 (port 8080)"]
        F["Filtre JWT et<br/>Spring Security"]
        C["Contrôleurs REST"]
        M["Services métier"]
        R["Repositories JPA"]
        F --> C --> M --> R
    end

    DB[("MySQL<br/>medisync")]

    U --> G
    I -->|"JSON + Bearer token"| F
    R --> DB
```

| Couche | Technologies |
| --- | --- |
| Frontend | Angular 21, Angular Material, TypeScript 5.9, RxJS, SCSS |
| Backend | Java 17, Spring Boot 3.3.6 (Web, Security, Data JPA, Validation) |
| Sécurité | JWT (jjwt), BCrypt, 2FA par code TOTP |
| Base de données | MySQL, tables créées automatiquement par Hibernate |
| Tests | Vitest (frontend) |

## Fonctionnement

### Connexion

Le token JWT est valable 120 minutes. L'intercepteur Angular l'ajoute ensuite à chaque requête.

```mermaid
sequenceDiagram
    actor U as Utilisateur
    participant A as Angular
    participant S as API Spring Boot
    participant D as MySQL

    U->>A: Email et mot de passe
    A->>S: POST /api/auth/login
    S->>D: Recherche du compte
    D-->>S: Compte et rôle
    S->>S: Vérification BCrypt
    opt 2FA activée
        S-->>A: requiresTwoFactor = true
        U->>A: Code à 6 chiffres
        A->>S: POST /api/auth/login avec totpCode
        S->>S: Vérification du code TOTP
    end
    S->>D: Écriture dans le journal d'audit
    S-->>A: Token JWT et profil
    A-->>U: Redirection vers l'espace du rôle
```

### Cycle de vie d'un rendez-vous

Un créneau déjà réservé chez un médecin est refusé, sauf si le rendez-vous qui l'occupait a été annulé. Le patient ne peut modifier son rendez-vous que tant qu'il est en attente.

```mermaid
stateDiagram-v2
    state "En attente (REQUESTED)" as R
    state "Confirmé (CONFIRMED)" as C
    state "Annulé (CANCELLED)" as X

    [*] --> R : Patient ou secrétaire réserve
    R --> C : Médecin ou secrétaire confirme
    R --> X : Médecin ou secrétaire annule
    C --> X : Médecin ou secrétaire annule
```

L'API connaît aussi les statuts `COMPLETED` et `NO_SHOW`, que l'interface ne propose pas encore.

### Parcours de soin

```mermaid
flowchart LR
    A["Le patient réserve<br/>un créneau"] --> B["Le médecin ou la<br/>secrétaire confirme"]
    B --> C["Consultation"]
    C --> D["Le médecin rédige le<br/>compte rendu et l'ordonnance"]
    D --> E["Le patient les consulte<br/>dans son espace"]
```

Un médecin n'accède qu'aux dossiers des patients ayant au moins un rendez-vous avec lui.

## Modèle de données

```mermaid
erDiagram
    app_users ||--o{ user_roles : "possède"
    app_users ||--o| doctor_profiles : "a pour profil"
    app_users ||--o{ appointments : "réserve (patient)"
    doctor_profiles ||--o{ appointments : "reçoit"
    app_users ||--o{ medical_records : "concerne (patient)"
    app_users ||--o{ medical_records : "rédige (médecin)"

    app_users {
        bigint id PK
        string first_name
        string last_name
        string email UK
        string social_security_number UK
        string phone
        string password
        boolean two_factor_enabled
        string two_factor_secret
        boolean enabled
        datetime created_at
    }
    user_roles {
        bigint user_id FK
        string role
    }
    doctor_profiles {
        bigint id PK
        bigint user_id FK
        string specialty
        string location
        string spoken_languages
        decimal consultation_fee
    }
    appointments {
        bigint id PK
        bigint patient_id FK
        bigint doctor_id FK
        datetime starts_at
        int duration_minutes
        string reason
        string booked_for_name
        string status
    }
    medical_records {
        bigint id PK
        bigint patient_id FK
        bigint doctor_id FK
        string report
        string prescription
        datetime created_at
    }
    audit_logs {
        bigint id PK
        string action
        string performed_by
        string target_type
        string target_id
        string details
        datetime created_at
    }
```

`audit_logs` n'a pas de clé étrangère : l'historique est conservé même si un compte est supprimé.

## Captures d'écran

Les personnes et données affichées sont fictives.

### Accès

| Connexion | Inscription |
| --- | --- |
| ![Connexion](docs/screenshots/connexion.png) | ![Inscription](docs/screenshots/inscription.png) |

### Espace patient

| Accueil | Rendez-vous |
| --- | --- |
| ![Accueil patient](docs/screenshots/patient-tableau-de-bord.png) | ![Rendez-vous du patient](docs/screenshots/patient-rendez-vous.png) |
| **Dossier médical** | **Ordonnances** |
| ![Dossier médical](docs/screenshots/patient-dossier-medical.png) | ![Ordonnances](docs/screenshots/patient-ordonnances.png) |

**Profil et double authentification**

![Profil et 2FA](docs/screenshots/patient-profil-2fa.png)

### Espace médecin

| Tableau de bord | Planning |
| --- | --- |
| ![Tableau de bord médecin](docs/screenshots/medecin-tableau-de-bord.png) | ![Planning](docs/screenshots/medecin-planning.png) |
| **Consultations** | **Patients et comptes rendus** |
| ![Consultations](docs/screenshots/medecin-consultations.png) | ![Patients](docs/screenshots/medecin-patients.png) |

### Espace secrétaire

| Tableau de bord | Rendez-vous |
| --- | --- |
| ![Tableau de bord secrétaire](docs/screenshots/secretaire-tableau-de-bord.png) | ![Gestion des rendez-vous](docs/screenshots/secretaire-rendez-vous.png) |

**Facturation**

![Facturation](docs/screenshots/secretaire-facturation.png)

### Espace administrateur

| Tableau de bord | Personnel |
| --- | --- |
| ![Tableau de bord administrateur](docs/screenshots/admin-tableau-de-bord.png) | ![Personnel](docs/screenshots/admin-personnel.png) |
| **Établissement** | **Finance** |
| ![Établissement](docs/screenshots/admin-etablissement.png) | ![Finance](docs/screenshots/admin-finance.png) |
| **Statistiques** | **Journal d'audit** |
| ![Statistiques](docs/screenshots/admin-statistiques.png) | ![Journal d'audit](docs/screenshots/admin-audit.png) |

Le journal d'audit n'est pas dans le menu : ouvrir `/admin/audit` directement.

## Installation

### Prérequis

- Java 17 ou plus récent
- Maven 3.9
- Node.js compatible avec Angular 21, et npm
- MySQL sur le port 3306 (par exemple avec XAMPP)

### 1. Base de données

Démarrer MySQL. La base `medisync` et ses tables sont créées au premier lancement du backend.

Par défaut, l'application utilise le compte `root` sans mot de passe. Pour changer, modifier `spring.datasource` dans [application.yml](medisync-backend/backend/src/main/resources/application.yml).

### 2. Backend

```bash
cd medisync-backend/backend
mvn spring-boot:run
```

L'API répond sur `http://localhost:8080`. Pour vérifier : `http://localhost:8080/api/doctors`.

### 3. Frontend

Dans un second terminal :

```bash
cd medisync-frontend
npm install
npm start
```

L'application est disponible sur `http://localhost:4200`.

### Tests du frontend

```bash
cd medisync-frontend
npm test
```

### En cas de problème

| Symptôme | Solution |
| --- | --- |
| `listen EACCES ... 4200` sous Windows | Le port est réservé par le système. Lancer `npm start -- --port 3000` : ce port est aussi autorisé par le backend |
| `Communications link failure` au démarrage du backend | MySQL n'est pas démarré ou n'écoute pas sur le port 3306 |
| Erreur CORS dans le navigateur | Ajouter l'adresse du frontend à `app.cors.allowed-origins` dans `application.yml` |

## Comptes de test

Ces comptes sont créés automatiquement au premier lancement.

| Rôle | Email | Mot de passe |
| --- | --- | --- |
| Administrateur | `admin@medisync.local` | `Admin@1234` |
| Médecin | `doctor@medisync.local` | `Doctor@1234` |
| Patient | `patient@medisync.local` | `Patient@1234` |

Il n'y a pas de compte secrétaire par défaut : le créer avec le compte administrateur, dans **Personnel > Ajouter un membre**.

## API REST

Sauf mention « Public », chaque requête doit contenir l'en-tête `Authorization: Bearer <token>`.

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Créer un compte |
| POST | `/api/auth/login` | Public | Se connecter |
| POST | `/api/auth/2fa/setup` | Connecté | Générer le secret et le QR code |
| POST | `/api/auth/2fa/enable` | Connecté | Activer la 2FA |
| DELETE | `/api/auth/2fa/disable` | Connecté | Désactiver la 2FA |
| GET | `/api/doctors?q=` | Public | Lister ou rechercher les médecins |
| GET | `/api/appointments/availability?doctorId=&date=` | Patient, secrétaire | Créneaux libres |
| POST | `/api/appointments` | Patient, secrétaire | Réserver pour soi |
| GET | `/api/appointments/me` | Patient | Ses rendez-vous |
| GET | `/api/appointments/doctor/me` | Médecin | Son planning |
| GET | `/api/appointments/secretary` | Secrétaire | Tous les rendez-vous |
| POST | `/api/appointments/secretary` | Secrétaire | Réserver pour un patient |
| PATCH | `/api/appointments/{id}` | Patient, secrétaire | Modifier un rendez-vous |
| PATCH | `/api/appointments/{id}/status?status=` | Médecin, secrétaire | Changer le statut |
| GET | `/api/medical-records/me` | Patient | Son dossier médical |
| POST | `/api/medical-records` | Médecin | Ajouter un compte rendu |
| GET | `/api/medical-records/doctor/patients` | Médecin | Ses patients |
| GET | `/api/medical-records/doctor/patients/{patientId}` | Médecin | Dossier d'un patient |
| GET | `/api/admin/dashboard` | Admin | Indicateurs généraux |
| GET, POST | `/api/admin/users` | Admin | Lister ou créer des utilisateurs |
| PATCH, DELETE | `/api/admin/users/{id}` | Admin | Modifier ou supprimer un utilisateur |
| GET | `/api/admin/audit?page=&size=` | Admin | Journal d'audit |

Des exemples de requêtes sont fournis dans [api.http](medisync-backend/backend/api.http).

## Structure du projet

```text
medisync/
├── docs/screenshots/            Captures utilisées dans ce README
├── medisync-backend/
│   ├── docs/ARCHITECTURE.md
│   └── backend/
│       ├── api.http             Exemples de requêtes
│       ├── database/            Script de création de la base
│       ├── pom.xml
│       └── src/main/
│           ├── java/com/medisync/
│           │   ├── admin/       Utilisateurs et indicateurs
│           │   ├── appointment/ Rendez-vous et créneaux
│           │   ├── audit/       Journal d'audit
│           │   ├── auth/        Connexion, inscription, 2FA
│           │   ├── common/      Gestion des erreurs
│           │   ├── config/      Comptes de test
│           │   ├── doctor/      Profils des médecins
│           │   ├── medical/     Dossiers médicaux
│           │   ├── security/    JWT et règles d'accès
│           │   └── user/        Utilisateurs et rôles
│           └── resources/application.yml
└── medisync-frontend/
    └── src/app/
        ├── core/                Guards, intercepteur, modèles, services
        ├── features/            Pages : accueil, auth, patient, doctor, secretary, admin
        ├── layouts/             Menu et barre supérieure
        └── shared/              Composants réutilisables
```

## Limites actuelles

### Fonctionnalités à terminer

- **Finance, Statistiques et Établissement** (administrateur) et **Consultations** (médecin) affichent des données d'exemple écrites dans le code.
- **Allergies et antécédents** : les valeurs affichées dans le dossier vu par le médecin sont fictives, même pour un patient réel. Ne pas s'y fier.
- **La facturation**, les documents ajoutés par le médecin et ses disponibilités sont enregistrés dans le navigateur (`localStorage`), pas dans la base de données. Les disponibilités ne modifient donc pas les créneaux proposés aux patients.
- **La modification du profil** et le **téléchargement PDF des ordonnances** ne sont pas encore disponibles.
- Les chiffres et mentions de la page d'accueil (nombre de patients, certification RGPD) sont des textes d'illustration.

### Avant une mise en production

- **Bloquer le choix du rôle à l'inscription.** `POST /api/auth/register` est public et accepte un champ `role`, y compris `ADMIN`.
- Remplacer le secret JWT de `application.yml` et le fournir par une variable d'environnement.
- Supprimer les comptes de test et définir un mot de passe MySQL.
- Servir l'application en HTTPS.
