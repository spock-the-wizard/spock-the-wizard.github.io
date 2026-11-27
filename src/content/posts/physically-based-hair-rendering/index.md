---
title: "Physically-based Hair Rendering"
date: 2025-01-17
updated: 2025-07-29
section: research
lang: ko
tags: ["Hair","Rendering"]
---
연구실 세미나를 준비하면서 새롭게 공부한 내용이다.

### 💈Introduction

Hair 는 인간의 개성을 표현하는 아주 중요한 요소이다. 때문에 사실적으로 인간의 헤어스타일을 시뮬레이션하고 렌더링하는 기술은 게임, 애니메이션 분야에서 수요가 높다. 하지만 인간의 머리카락을 사실적으로 렌더링하는 것은 많은 연산량을 필요로 한다.

왜 그렇냐. 우선, 인간의 **머리카락 가닥 수는 어마어마**하다. 엘사의 경우, (머리를 땋고 있음에도 불구하고) 사실적으로 시뮬레이션 및 렌더링하기 위해 필요한 가닥 수가 약 40만개였다고 한다. 게다가 사실적인 렌더링을 하려면 path tracing 과 같은 실제 빛의 움직임을 모방하는 알고리즘이 필수적인데, hair 에서 빛이 그리는 경로가 매우 복잡해 path tracing 의 연산량이 높아진다.

그래픽스 커뮤니티에서 어떻게 사실적 Hair Rendering을 해왔는지 알아보자.

### 💈Marschner Model (2003)

Marschner 모델은 **머리카락의 쉐이딩(shading) 모델**이다. 이 모델에서는 hair 가닥이 부도체인 원기둥(dielectric cylinder)이라고 가정한다. 그리고 이 cylinder 를 머리카락처럼 보이게 하기 위한 함수를 제시했다.

이 “함수” 를 조금 더 파보자. 이는 일종의 Bidirection Curve Scattering Distribution Function (BCSDF) 라고 볼 수 있는데, 우리가 일반적으로 알고 있는 Bidirectional Scattering Distribution Function (BSDF) 를 곡선(curve)나 휘어진 원기둥(curved cylinder)에 대해 적용한 것이라고 볼 수 있다. Marschner 와 동료들은 BCSDF 를 도출하기 위해 실제 hair fiber 에 여러 방향의 레이저를 쪼아서 빛의 산란(scattering) 분포를 측정했다고 한다. 그렇게 측정한 데이터를 어떻게 shading model 로 표현했는지 보자.

![Hair 원기둥의 단면에서 Directional light의 입사각도(theta_i) 와 outgoing direction(phi)의 관계를 나타내는 그림. Viewing direction (phi)에 따른 실제 데이터 값(실선)과 shading model 분포(점선)를 나타내고 있다. (출처: 1)](./image-1.png)

<p class="caption">Hair 원기둥의 단면에서 Directional light의 입사각도(theta_i) 와 outgoing direction(phi)의 관계를 나타내는 그림. Viewing direction (phi)에 따른 실제 데이터 값(실선)과 shading model 분포(점선)를 나타내고 있다. (출처: [1])</p>

이들이 제안한 shading model 은 세개의 “mode”로 구성된다. 여기서 mode 란 복잡한 산란 함수를 더 작고 단순한 함수들로 쪼개기 위한 분류이다. 각 mode 는 각기 다른 유형의 light path 를 나타낸다. 모드의 종류는 다음과 같다.

- Reflection (R): 빛이 원기둥 표면을 맞고 다시 바깥을 향해 반사됨.
- Transmission-Reflection-Transmission (TRT): 빛이 원기둥 안으로 투과하고(transmission), 내부에서 반사하고(reflection), 원기둥 밖을 향해 투과함(transmission)
- Transmission-Transmission (TT): 빛이 원기둥 안으로 투과하고(transmission), 내부에서 바깥으로 투과함(transmission)

![R, TT, TRT 현상이 나타내는 light path 를 원기둥의 단면에서 시각화한 그림. (출처: 1)](./image-2.png)

<p class="caption">R, TT, TRT 현상이 나타내는 light path 를 원기둥의 단면에서 시각화한 그림. (출처: [1])</p>

이 세 mode 들이 나타내는 현상을 high-level 하게 살펴보자. 아래 그림에서는 같은 머리여도 빛의 방향에 따라 눈에 보이는 색이 확연히 차이난다. 그 이유는 빛의 위치에 따라 세 mode 들의 상대적 세기가 바뀌기 때문이라고 한다. 

![빛의 각도를 달리했을때 만들어지는 light path 의 분포가 바뀌어 mode 들의 상대적 세기가 달라진다. 결과적으로 우리 눈에는 다른 색들이 보인다. 출처: 1](./image-3.png)

<p class="caption">빛의 각도를 달리했을때 만들어지는 light path 의 분포가 바뀌어 mode 들의 상대적 세기가 달라진다. 결과적으로 우리 눈에는 다른 색들이 보인다. 출처: [1]</p>

한 단계만 더 깊게 들어가보자. 각 mode 의 모델은 longitudinal 부분 $M(.)$과 azimuthal 부분 $N(.)$으로 나눌 수 있다. Longitudinal 성분은 Guassian 으로 모델링했다. 

Azimuthal 함수를 보자. 원의 둘레를 따라 관측 방향을 달리할때의 분포를 모델링하기 위해 위와 같이 원기둥의 단면에서의 light path 기하를 분석했다. 들어오는 빛의 각도와 중심으로부터의 거리에 따라 각 mode 의 light path 를 통해 전달되는 에너지의 양을 계산했다. 이때 원기둥 내부는 volumetric 하다고 가정하는데, 빛이 볼륨을 통과하면서 생기는 감쇠(attenuation)도 고려했다. 

최종 Shading model 은 **세 산란 mode의 합**으로 나타낸다.

$$
\begin{gathered}
S(\phi_i,\theta_i;\phi_r,\theta_r) = \frac{M_R(\theta_h) N_R(\eta';\phi_i,\theta_r)}{\cos^2\theta_d}+\\\frac{M_{TT}(\theta_h) N_{TT}(\eta';\phi_i,\theta_r)}{\cos^2\theta_d}+\\\frac{M_{TRT}(\theta_h)N_{TRT}(..)}{\cos^2\theta_d}
\end{gathered}
$$

### 💈Dual Scattering (2008)

위에서 소개한 Marschner 모델은 사실적인 머리카락을 쉐이딩할 수 있는 모델이다. 하지만 이는 어디까지나 머리카락 한 가닥이다. 어느 세월에 엘사의 풍성한 머리결을 하나하나 그린다는 말인가. 엘사의 머리를 렌더링하려면 그의 머리카락 정글 속을 누비면서 path tracing 알고리즘으로 비싼 연산을 해야한다.

이를 해결하기 위한 방법으로는 dual scattering 방법이 있다. 2008년도에 제시된 모델로, 길고 복잡한 Path 를 trace 하지 않고도 **multiple scattering 효과를 근사할 수 있는 모델**을 제시했다. 더 획기적인 것은, **실시간 렌더링**이 가능하다는 것이다.

![출처: 직접 그림.](./image-4.png)

<p class="caption">출처: 직접 그림.</p>

여기서 말하는 “multiple scattering” 이 무엇을 의미하는지 살펴보자. 빛이 광원에서 출발해 카메라에 들어오기 전까지 물체와 한 번만 interaction 하면 “single scattering”, 여러번 interaction 을 거치면 “multiple scattering” 이라고 한다. 이는 피부 렌더링에 많이 쓰이는 Bidirectional Scattering Surface Reflection Distribution Function (BSSRDF) 이론에서도 자주 등장하는 용어들이다. Hair 의 경우, multiple scattering 에 해당되는 light path 의 역할이 매우 중요한데, 그 이유는 실세계에서 우리가 머리카락을 볼때 빛이 이처럼 복잡한 경로를 그리면서 눈에 도달하기 때문이다.

아래는 Dual scattering 논문에서의 예시 그림이다. 가장 왼쪽의 그림은 첫번째 bounce, 즉 single scattering 만 계산한 결과인데, 빛을 full 로 시뮬레이션한 두번째 그림 (”Path Tracing Reference”) 보다 훨씬 어둡게 나오는 것을 볼 수 있다. 요약하자면, hair rendering 에서 multiple scattering 의 시각적으로 봤을때 매우 크며, 이를 빠르게 렌더링할 수 있는 방법이 dual scattering 방법이다.

![Multiple Scattering 은 정확한 Hair 색 표현에 필수적인 요소이다. Dual Scattering 은 기존의 Path tracing 방법에 비해 훨씬 빠른 속도로 렌더링할 수 있는 방법이다. (출처: 2)](./image-5.png)

<p class="caption">Multiple Scattering 은 정확한 Hair 색 표현에 필수적인 요소이다. Dual Scattering 은 기존의 Path tracing 방법에 비해 훨씬 빠른 속도로 렌더링할 수 있는 방법이다. (출처: [2])</p>

요약하자면 이 논문에서는 머리카락 낱개가 아닌, **머리카락 집단(cluster)이 주어졌을때의 shading model 을 제시**했다. 때문에 개별 light path 를 일일이 trace 하지 않고 추가 한번만 더 trace 해서 이들의 모델을 evaluate 하면 된다.

이 논문도 단점은 있다고 한다. 최근에 나온 딥러닝 기반(neural) 방법[3]에서는 dual scattering 방법이 밝은 색의 hair rendering 시 특유의 soft 한 느낌을 못 살린다고 지적한 바 있다. 

### 💈Disney Model (2015)

이 모델은 Disney 내부의 path tracer와 함께 쓰려고 만든 single scattering 모델이다. Mitsuba3 의 hair model 도 이 모델을 바탕으로 한다. Marschner 모델과의 차이점은 다음과 같다.

- **추가된 Isotropic lobe:** Marschner 모델이 세 개의 lobe 만 썼다면 여기서는 3번 이후의 interaction 의 효과를 담기 위한 isotropic lobe 를 추가했다.
- **Artist-friendly 한 파라미터**: 기존 모델들은 single-scattering albedo 등의 물리적 파라미터를 사용하는데 아티스트들에게 더 직관적인 multiple-scattering albedo 를 사용했다. 이를 위해 physical parameter를 artist-friendly parameter로 바꾸기 위한 mapping 을 유도했다.
- **종(Species) 파라미터 추가:** 이 부분은 조금 놀라웠다. Fiber 들은 medulla 라고 하는 중심 core가 있는데, 인간과 짐승은 이 부분의 두께가 달라 산란 분포 역시 달르다고 한다. 이를 표현하기 위해 medullary index 라는 것을 도입했다.

![인간과 짐승의 털은 다른 구조로 되있어 산란 분포도 상이하다. (출처: 4)](./image-6.png)

<p class="caption">인간과 짐승의 털은 다른 구조로 되있어 산란 분포도 상이하다. (출처: [4])</p>

### 💈Conclusion

Hair rendering 기술을 살펴봤다. Hair rendering 은 피부(skin)나 옷(garment) 도메인과는 달리 Strand-based 기하로 인한 챌린지가 있다. 하지만 Scattering distribution 을 analytic lobe 로 표현하는 방법이나, multiple-scattering 효과를 근사하기 위한 방법 등 비슷한 점이 굉장히 많았다. (당연한 말일 수도 있다..)

Hair rendering acceleration 을 위한 뉴럴 방법[4]도 나온 것이 있지만, scene-specific 하다는 아쉬운 점이 있다.

### 💈References

- Marschner, Stephen R., et al. "**Light scattering from human hair fibers.**" *ACM Transactions on Graphics (TOG)* 22.3 (2003): 780-791.
- Zinke, Arno, et al. "**Dual scattering approximation for fast multiple scattering in hair.**" *ACM SIGGRAPH 2008 papers*. 2008. 1-10.
- KT, Aakash, et al. **"Accelerating Hair Rendering by Learning High‐Order Scattered Radiance."** *Computer graphics forum*. Vol. 42. No. 4. 2023.
- Chiang, Matt Jen-Yuan, et al. **"A practical and controllable hair and fur model for production path tracing."** *ACM SIGGRAPH 2015 Talks*. 2015. 1-1.
