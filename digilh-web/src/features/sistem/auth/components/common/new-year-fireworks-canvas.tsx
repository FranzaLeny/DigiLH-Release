'use client';

import { useEffect, useRef } from 'react';

type NewYearFireworksCanvasProps = { reducedMotion: boolean };

const PALETTE = ['#facc15', '#fef3c7', '#34d399', '#67e8f9', '#fb7185', '#c084fc', '#ffffff'];

const createGlowCanvas = (): HTMLCanvasElement => {
	const canvas = document.createElement('canvas');
	canvas.width = 64;
	canvas.height = 64;
	const ctx = canvas.getContext('2d');
	if (!ctx) return canvas;
	const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
	gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
	gradient.addColorStop(0.22, 'rgba(255, 250, 220, 0.92)');
	gradient.addColorStop(0.55, 'rgba(255, 220, 140, 0.35)');
	gradient.addColorStop(1, 'rgba(255, 200, 100, 0)');
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, 64, 64);
	return canvas;
};

const pickColor = () => PALETTE[Math.floor(Math.random() * PALETTE.length)] ?? '#facc15';

const initCanvas2DFallback = (container: HTMLDivElement, reducedMotion: boolean): (() => void) => {
	const canvas = document.createElement('canvas');
	canvas.className = 'block size-full';
	container.appendChild(canvas);
	const ctx = canvas.getContext('2d');
	if (!ctx) {
		return () => {
			container.removeChild(canvas);
		};
	}

	type Particle2D = {
		x: number;
		y: number;
		vx: number;
		vy: number;
		life: number;
		maxLife: number;
		color: string;
		size: number;
	};

	const particles: Particle2D[] = [];
	const stars = Array.from({ length: 80 }, () => ({
		x: Math.random(),
		y: Math.random(),
		r: Math.random() * 1.8 + 0.6,
		alpha: Math.random() * 0.6 + 0.25
	}));

	const resize = () => {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		canvas.width = Math.max(1, Math.floor(container.clientWidth * dpr));
		canvas.height = Math.max(1, Math.floor(container.clientHeight * dpr));
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	};
	resize();

	const spawnBurst = (cx: number, cy: number) => {
		const color = pickColor();
		const count = 65;
		for (let i = 0; i < count; i++) {
			const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
			const speed = 1.6 + Math.random() * 4.2;
			particles.push({
				x: cx,
				y: cy,
				vx: Math.cos(angle) * speed,
				vy: Math.sin(angle) * speed,
				life: 0,
				maxLife: 1.4 + Math.random() * 0.8,
				color,
				size: 1.8 + Math.random() * 2.2
			});
		}
	};

	const handleClick = (e: MouseEvent) => {
		if (reducedMotion) return;
		const rect = container.getBoundingClientRect();
		spawnBurst(e.clientX - rect.left, e.clientY - rect.top);
	};

	window.addEventListener('resize', resize);
	container.addEventListener('click', handleClick);

	let rafId = 0;
	let lastTime = performance.now();
	let nextBurst = 0.2;

	const render = (now: number) => {
		const dt = Math.min((now - lastTime) / 1000, 0.05);
		lastTime = now;
		const w = container.clientWidth;
		const h = container.clientHeight;
		ctx.clearRect(0, 0, w, h);

		for (const s of stars) {
			ctx.fillStyle = `rgba(254, 243, 199, ${s.alpha})`;
			ctx.beginPath();
			ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
			ctx.fill();
		}

		if (!reducedMotion) {
			nextBurst -= dt;
			if (nextBurst <= 0) {
				spawnBurst(w * (0.18 + Math.random() * 0.64), h * (0.18 + Math.random() * 0.42));
				nextBurst = 0.75 + Math.random() * 0.9;
			}

			for (let i = particles.length - 1; i >= 0; i--) {
				const p = particles[i];
				p.life += dt;
				if (p.life >= p.maxLife) {
					particles.splice(i, 1);
					continue;
				}
				p.vx *= 0.97;
				p.vy = p.vy * 0.97 + 0.07;
				p.x += p.vx;
				p.y += p.vy;
				const alpha = 1 - p.life / p.maxLife;
				ctx.globalAlpha = alpha;
				ctx.fillStyle = p.color;
				ctx.beginPath();
				ctx.arc(p.x, p.y, p.size * (0.4 + alpha * 0.6), 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.globalAlpha = 1;
		}

		rafId = requestAnimationFrame(render);
	};

	rafId = requestAnimationFrame(render);

	return () => {
		cancelAnimationFrame(rafId);
		window.removeEventListener('resize', resize);
		container.removeEventListener('click', handleClick);
		if (canvas.parentNode === container) container.removeChild(canvas);
	};
};

export const NewYearFireworksCanvas = ({ reducedMotion }: NewYearFireworksCanvasProps) => {
	const containerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		let disposed = false;
		let cleanup: (() => void) | null = null;

		const setup = async () => {
			try {
				const THREE = await import('three');
				if (disposed || !containerRef.current) return;

				const width = Math.max(1, container.clientWidth);
				const height = Math.max(1, container.clientHeight);

				const scene = new THREE.Scene();
				const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 200);
				camera.position.set(0, 2, 34);

				const renderer = new THREE.WebGLRenderer({
					alpha: true,
					antialias: true,
					powerPreference: 'high-performance'
				});
				renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
				renderer.setSize(width, height);
				renderer.setClearColor(0x000000, 0);
				renderer.domElement.className = 'block size-full';
				container.appendChild(renderer.domElement);

				const glowTexture = new THREE.CanvasTexture(createGlowCanvas());

				// Ambient golden & emerald stardust field
				const dustCount = 240;
				const dustPositions = new Float32Array(dustCount * 3);
				const dustColors = new Float32Array(dustCount * 3);
				const dustSpeeds = new Float32Array(dustCount);
				const tmpColor = new THREE.Color();

				for (let i = 0; i < dustCount; i++) {
					dustPositions[i * 3] = (Math.random() - 0.5) * 62;
					dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 38;
					dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 26 - 6;
					dustSpeeds[i] = 0.25 + Math.random() * 0.55;
					tmpColor.set(i % 3 === 0 ? '#34d399' : i % 3 === 1 ? '#facc15' : '#fef3c7');
					dustColors[i * 3] = tmpColor.r;
					dustColors[i * 3 + 1] = tmpColor.g;
					dustColors[i * 3 + 2] = tmpColor.b;
				}

				const dustGeometry = new THREE.BufferGeometry();
				dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
				dustGeometry.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
				const dustMaterial = new THREE.PointsMaterial({
					size: 0.55,
					map: glowTexture,
					transparent: true,
					opacity: 0.72,
					vertexColors: true,
					blending: THREE.AdditiveBlending,
					depthWrite: false
				});
				const dustPoints = new THREE.Points(dustGeometry, dustMaterial);
				scene.add(dustPoints);

				type Burst = {
					points: InstanceType<typeof THREE.Points>;
					geometry: InstanceType<typeof THREE.BufferGeometry>;
					material: InstanceType<typeof THREE.PointsMaterial>;
					velocities: Float32Array;
					baseColors: Float32Array;
					age: number;
					duration: number;
					gravity: number;
					drag: number;
				};

				type Rocket = {
					mesh: InstanceType<typeof THREE.Mesh>;
					vy: number;
					vx: number;
					vz: number;
					targetY: number;
					color: string;
					trailTimer: number;
				};

				type HaloRing = {
					mesh: InstanceType<typeof THREE.Mesh>;
					material: InstanceType<typeof THREE.MeshBasicMaterial>;
					age: number;
					duration: number;
				};

				type TrailSpark = {
					mesh: InstanceType<typeof THREE.Mesh>;
					material: InstanceType<typeof THREE.MeshBasicMaterial>;
					vy: number;
					age: number;
					duration: number;
				};

				const bursts: Burst[] = [];
				const rockets: Rocket[] = [];
				const halos: HaloRing[] = [];
				const trailSparks: TrailSpark[] = [];
				const rocketGeo = new THREE.SphereGeometry(0.22, 8, 8);
				const trailGeo = new THREE.SphereGeometry(0.11, 6, 6);
				const haloGeo = new THREE.RingGeometry(0.65, 0.92, 48);

				const createBurst = (x: number, y: number, z: number, hexColor?: string) => {
					const mainHex = hexColor ?? pickColor();
					const accentHex = pickColor();
					const style = Math.floor(Math.random() * 3); // 0: sphere, 1: double-ring, 2: willow
					const count = style === 2 ? 120 : 140;

					const positions = new Float32Array(count * 3);
					const colors = new Float32Array(count * 3);
					const baseColors = new Float32Array(count * 3);
					const velocities = new Float32Array(count * 3);

					const mainColor = new THREE.Color(mainHex);
					const accentColor = new THREE.Color(accentHex);
					const tiltX = (Math.random() - 0.5) * 0.9;
					const tiltZ = (Math.random() - 0.5) * 0.9;
					const dir = new THREE.Vector3();
					const euler = new THREE.Euler(tiltX, Math.random() * Math.PI, tiltZ);

					for (let i = 0; i < count; i++) {
						positions[i * 3] = x;
						positions[i * 3 + 1] = y;
						positions[i * 3 + 2] = z;

						if (style === 0) {
							// Fibonacci sphere chrysanthemum
							const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
							const theta = Math.PI * (1 + Math.sqrt(5)) * i;
							const speed = 7 + Math.random() * 5.2;
							dir.setFromSphericalCoords(speed, phi, theta);
						} else if (style === 1) {
							// Dual Saturn ring burst
							const ringIdx = i % 2;
							const angle = (Math.PI * 2 * (i / 2)) / (count / 2);
							const speed = ringIdx === 0 ? 11 + Math.random() * 1.4 : 6.2 + Math.random() * 1.4;
							dir.set(
								Math.cos(angle) * speed,
								Math.sin(angle) * speed * (ringIdx === 0 ? 0.38 : 1),
								Math.sin(angle) * speed * (ringIdx === 0 ? 0.9 : 0.35)
							);
							dir.applyEuler(euler);
						} else {
							// Golden willow
							const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
							const theta = Math.PI * (1 + Math.sqrt(5)) * i;
							const speed = 5.5 + Math.random() * 4.5;
							dir.setFromSphericalCoords(speed, phi, theta);
							dir.y += 1.6;
						}

						velocities[i * 3] = dir.x + (Math.random() - 0.5) * 0.8;
						velocities[i * 3 + 1] = dir.y + (Math.random() - 0.5) * 0.8;
						velocities[i * 3 + 2] = dir.z + (Math.random() - 0.5) * 0.8;

						const c = style === 2 ? mainColor : i % 3 === 0 ? accentColor : mainColor;
						baseColors[i * 3] = c.r;
						baseColors[i * 3 + 1] = c.g;
						baseColors[i * 3 + 2] = c.b;
						colors[i * 3] = c.r;
						colors[i * 3 + 1] = c.g;
						colors[i * 3 + 2] = c.b;
					}

					const geometry = new THREE.BufferGeometry();
					geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
					geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

					const material = new THREE.PointsMaterial({
						size: style === 2 ? 1.05 : 0.95,
						map: glowTexture,
						transparent: true,
						opacity: 1,
						vertexColors: true,
						blending: THREE.AdditiveBlending,
						depthWrite: false
					});

					const points = new THREE.Points(geometry, material);
					scene.add(points);
					bursts.push({
						points,
						geometry,
						material,
						velocities,
						baseColors,
						age: 0,
						duration: style === 2 ? 2.8 : 2.1,
						gravity: style === 2 ? 6.2 : 4.2,
						drag: style === 2 ? 0.955 : 0.968
					});

					const haloMat = new THREE.MeshBasicMaterial({
						color: mainHex,
						transparent: true,
						opacity: 0.42,
						side: THREE.DoubleSide,
						blending: THREE.AdditiveBlending,
						depthWrite: false
					});
					const haloMesh = new THREE.Mesh(haloGeo, haloMat);
					haloMesh.position.set(x, y, z);
					haloMesh.lookAt(camera.position);
					scene.add(haloMesh);
					halos.push({ mesh: haloMesh, material: haloMat, age: 0, duration: 0.65 });
				};

				const launchRocket = (targetX?: number, targetY?: number) => {
					const color = pickColor();
					const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 });
					const mesh = new THREE.Mesh(rocketGeo, mat);
					const endX = targetX ?? (Math.random() - 0.5) * 32;
					const startX = endX + (Math.random() - 0.5) * 5;
					const endY = targetY ?? 2 + Math.random() * 11;
					const startY = -16;
					const z = (Math.random() - 0.5) * 8;
					mesh.position.set(startX, startY, z);
					scene.add(mesh);
					const travelTime = 0.65 + Math.random() * 0.25;
					rockets.push({
						mesh,
						vx: (endX - startX) / travelTime,
						vy: (endY - startY) / travelTime,
						vz: 0,
						targetY: endY,
						color,
						trailTimer: 0
					});
				};

				const pointerTarget = { x: 0, y: 0 };
				const handlePointerMove = (e: PointerEvent) => {
					const rect = container.getBoundingClientRect();
					if (rect.width <= 0 || rect.height <= 0) return;
					pointerTarget.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
					pointerTarget.y = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
				};

				const raycaster = new THREE.Raycaster();
				const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
				const hitPoint = new THREE.Vector3();
				const ndc = new THREE.Vector2();

				const handleClick = (e: MouseEvent) => {
					if (reducedMotion) return;
					const rect = container.getBoundingClientRect();
					ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
					ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
					raycaster.setFromCamera(ndc, camera);
					if (raycaster.ray.intersectPlane(plane, hitPoint)) {
						createBurst(hitPoint.x, hitPoint.y, (Math.random() - 0.5) * 4);
					}
				};

				const handleResize = () => {
					const nextW = Math.max(1, container.clientWidth);
					const nextH = Math.max(1, container.clientHeight);
					camera.aspect = nextW / nextH;
					camera.updateProjectionMatrix();
					renderer.setSize(nextW, nextH);
				};

				window.addEventListener('resize', handleResize);
				window.addEventListener('pointermove', handlePointerMove, { passive: true });
				container.addEventListener('click', handleClick);

				// Opening salvo
				if (!reducedMotion) {
					createBurst(-11, 7, -1, '#facc15');
					createBurst(10, 6, -2, '#34d399');
					launchRocket(0, 9);
				}

				let rafId = 0;
				let lastTime = performance.now();
				let nextLaunch = 0.55;

				const animate = (now: number) => {
					if (disposed) return;
					const dt = Math.min((now - lastTime) / 1000, 0.05);
					lastTime = now;

					// Smooth camera parallax
					camera.position.x += (pointerTarget.x * 2.4 - camera.position.x) * 0.04;
					camera.position.y += (2 + pointerTarget.y * 1.4 - camera.position.y) * 0.04;
					camera.lookAt(0, 2, 0);

					// Gentle stardust drift
					const dPos = dustGeometry.getAttribute('position') as InstanceType<
						typeof THREE.BufferAttribute
					>;
					for (let i = 0; i < dustCount; i++) {
						let ny = dPos.getY(i) + dustSpeeds[i] * dt * (reducedMotion ? 0.25 : 1);
						if (ny > 19) ny = -19;
						dPos.setY(i, ny);
					}
					dPos.needsUpdate = true;

					if (!reducedMotion) {
						nextLaunch -= dt;
						if (nextLaunch <= 0) {
							launchRocket();
							nextLaunch = 0.65 + Math.random() * 0.75;
						}

						// Update rockets
						for (let i = rockets.length - 1; i >= 0; i--) {
							const r = rockets[i];
							r.mesh.position.x += r.vx * dt;
							r.mesh.position.y += r.vy * dt;
							r.mesh.position.z += r.vz * dt;
							r.vy -= 2.2 * dt;
							r.trailTimer += dt;
							if (r.trailTimer >= 0.035) {
								r.trailTimer = 0;
								const sparkMat = new THREE.MeshBasicMaterial({
									color: '#fef3c7',
									transparent: true,
									opacity: 0.78,
									blending: THREE.AdditiveBlending,
									depthWrite: false
								});
								const sparkMesh = new THREE.Mesh(trailGeo, sparkMat);
								sparkMesh.position.set(
									r.mesh.position.x + (Math.random() - 0.5) * 0.18,
									r.mesh.position.y - 0.18,
									r.mesh.position.z
								);
								scene.add(sparkMesh);
								trailSparks.push({
									mesh: sparkMesh,
									material: sparkMat,
									vy: -1.4 - Math.random() * 1.2,
									age: 0,
									duration: 0.36
								});
							}
							if (r.mesh.position.y >= r.targetY || r.vy <= 1.5) {
								createBurst(r.mesh.position.x, r.mesh.position.y, r.mesh.position.z, r.color);
								scene.remove(r.mesh);
								(r.mesh.material as InstanceType<typeof THREE.MeshBasicMaterial>).dispose();
								rockets.splice(i, 1);
							}
						}

						// Update bursts
						for (let i = bursts.length - 1; i >= 0; i--) {
							const b = bursts[i];
							b.age += dt;
							const t = b.age / b.duration;
							if (t >= 1) {
								scene.remove(b.points);
								b.geometry.dispose();
								b.material.dispose();
								bursts.splice(i, 1);
								continue;
							}
							const pos = b.geometry.getAttribute('position') as InstanceType<
								typeof THREE.BufferAttribute
							>;
							const col = b.geometry.getAttribute('color') as InstanceType<typeof THREE.BufferAttribute>;
							const dragStep = b.drag ** (dt * 60);
							const twinkleBase = Math.max(0, 1 - t ** 1.45);
							const len = pos.count;

							for (let j = 0; j < len; j++) {
								const j3 = j * 3;
								b.velocities[j3] *= dragStep;
								b.velocities[j3 + 1] = b.velocities[j3 + 1] * dragStep - b.gravity * dt;
								b.velocities[j3 + 2] *= dragStep;

								pos.setXYZ(
									j,
									pos.getX(j) + b.velocities[j3] * dt,
									pos.getY(j) + b.velocities[j3 + 1] * dt,
									pos.getZ(j) + b.velocities[j3 + 2] * dt
								);

								const shimmer = t > 0.45 ? 0.72 + Math.sin(now * 0.025 + j * 1.7) * 0.28 : 1;
								const intensity = twinkleBase * shimmer;
								col.setXYZ(
									j,
									b.baseColors[j3] * intensity,
									b.baseColors[j3 + 1] * intensity,
									b.baseColors[j3 + 2] * intensity
								);
							}
							pos.needsUpdate = true;
							col.needsUpdate = true;
							b.material.opacity = twinkleBase;
						}

						// Update rocket comet trail sparks
						for (let i = trailSparks.length - 1; i >= 0; i--) {
							const s = trailSparks[i];
							s.age += dt;
							const t = s.age / s.duration;
							if (t >= 1) {
								scene.remove(s.mesh);
								s.material.dispose();
								trailSparks.splice(i, 1);
								continue;
							}
							s.mesh.position.y += s.vy * dt;
							s.mesh.scale.setScalar(1 - t * 0.7);
							s.material.opacity = 0.78 * (1 - t);
						}

						// Update shockwave rings
						for (let i = halos.length - 1; i >= 0; i--) {
							const h = halos[i];
							h.age += dt;
							const t = h.age / h.duration;
							if (t >= 1) {
								scene.remove(h.mesh);
								h.material.dispose();
								halos.splice(i, 1);
								continue;
							}
							const scale = 1 + t * 8.5;
							h.mesh.scale.set(scale, scale, 1);
							h.mesh.lookAt(camera.position);
							h.material.opacity = 0.42 * (1 - t);
						}
					}

					renderer.render(scene, camera);
					rafId = requestAnimationFrame(animate);
				};

				rafId = requestAnimationFrame(animate);

				cleanup = () => {
					cancelAnimationFrame(rafId);
					window.removeEventListener('resize', handleResize);
					window.removeEventListener('pointermove', handlePointerMove);
					container.removeEventListener('click', handleClick);

					for (const b of bursts) {
						scene.remove(b.points);
						b.geometry.dispose();
						b.material.dispose();
					}
					for (const r of rockets) {
						scene.remove(r.mesh);
						(r.mesh.material as InstanceType<typeof THREE.MeshBasicMaterial>).dispose();
					}
					for (const s of trailSparks) {
						scene.remove(s.mesh);
						s.material.dispose();
					}
					for (const h of halos) {
						scene.remove(h.mesh);
						h.material.dispose();
					}
					scene.remove(dustPoints);
					dustGeometry.dispose();
					dustMaterial.dispose();
					rocketGeo.dispose();
					trailGeo.dispose();
					haloGeo.dispose();
					glowTexture.dispose();
					renderer.dispose();
					if (renderer.domElement.parentNode === container) {
						container.removeChild(renderer.domElement);
					}
				};
			} catch {
				if (!disposed && containerRef.current) {
					cleanup = initCanvas2DFallback(containerRef.current, reducedMotion);
				}
			}
		};

		setup();

		return () => {
			disposed = true;
			cleanup?.();
		};
	}, [reducedMotion]);

	return <div aria-hidden='true' className='absolute inset-0' ref={containerRef} />;
};
