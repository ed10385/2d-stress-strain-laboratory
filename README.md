# 2D Stress & Strain Laboratory

Interactive web application for **EMT 5203 Experimental Stress Analysis**.

The application calculates and visualizes:

- Principal stresses and maximum in-plane shear stress
- Normal and shear stresses on a user-selected plane
- Mohr's circle and a rotated stress element
- Rectangular (0-45-90 degrees) and delta (0-60-120 degrees) strain rosettes
- Principal strains and principal strain directions
- Principal stresses from rosette strains using plane-stress Hooke's law
- Independent validation cases and sign conventions

## Run locally

```bash
cd 2d-stress-strain-laboratory
python3 -m http.server 4173
```

Open `http://localhost:4173`.

## Equations

For stress components `sigma_x`, `sigma_y`, and `tau_xy`:

```text
sigma_avg = (sigma_x + sigma_y) / 2
R = sqrt(((sigma_x - sigma_y) / 2)^2 + tau_xy^2)
sigma_1,2 = sigma_avg +/- R
theta_p = 1/2 atan2(2 tau_xy, sigma_x - sigma_y)

sigma_n(theta) = sigma_avg + (sigma_x - sigma_y)/2 cos(2 theta)
                 + tau_xy sin(2 theta)
tau_n(theta) = -(sigma_x - sigma_y)/2 sin(2 theta)
               + tau_xy cos(2 theta)
```

For principal strains:

```text
epsilon_avg = (epsilon_x + epsilon_y)/2
epsilon_1,2 = epsilon_avg +/- sqrt(((epsilon_x - epsilon_y)/2)^2
              + (gamma_xy/2)^2)
theta_p = 1/2 atan2(gamma_xy, epsilon_x - epsilon_y)
```

For an isotropic linear-elastic material under plane stress:

```text
sigma_x = E(epsilon_x + nu epsilon_y)/(1 - nu^2)
sigma_y = E(epsilon_y + nu epsilon_x)/(1 - nu^2)
tau_xy = E gamma_xy/[2(1 + nu)]
```

## Strain-rosette equations

Rectangular rosette:

```text
epsilon_x = epsilon_0
epsilon_y = epsilon_90
gamma_xy = 2 epsilon_45 - epsilon_0 - epsilon_90
```

Delta rosette:

```text
epsilon_x = epsilon_0
epsilon_y = 2(epsilon_60 + epsilon_120)/3 - epsilon_0/3
gamma_xy = 2(epsilon_60 - epsilon_120)/sqrt(3)
```

## Sign conventions and assumptions

- Positive normal stress and normal strain indicate tension.
- Positive engineering shear strain is `gamma_xy = 2 epsilon_xy`.
- Angles are positive counterclockwise from the positive x direction.
- Stress and strain transformations assume a two-dimensional orthonormal coordinate system.
- The plane-stress conversion assumes an isotropic, homogeneous, linear-elastic material.

## Validation

The interface includes analytical reference cases for:

- Pure normal stress: `100 MPa`, `40 MPa`, `0 MPa`
- Pure shear: `0 MPa`, `0 MPa`, `50 MPa`
- Rectangular rosette: `600`, `250`, `-200 microstrain`
- Delta rosette: `600`, `500`, `200 microstrain`
