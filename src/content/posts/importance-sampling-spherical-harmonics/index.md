---
title: "[Papers] Importance Sampling Spherical Harmonics"
date: 2025-02-17
updated: 2025-07-29
section: research
lang: ko
tags: ["Rendering","Spherical Harmonics"]
---
구면 조화 함수로부터 Importance sampling 하는 방법에 관한 2009년도 논문이다.

SH 를 쓰면 구면 함수를 SH basis 함수의 선형 조합으로 표현할 수 있다. SH를 연구에 사용하고 있는데, Importance sampling을 해야돼서 방법을 찾아봤다. 크게 어려울 것 같지는 않았다. SH 계수 크기로부터 pdf 를 만들어서 basis를 확률적으로 선택하고, 선택된 basis function의 형태에 맞게 ~~적당히~~ 샘플링을 하면 되지 않을까? 라고 생각했다. 그러다가 찾은 논문이 이 논문인데, 이런 방식으로 풀지 않아서 더 읽어봤다.

`TL;DR` 이 논문은 샘플링할때 SH 계수만 고려하지 않고, SH basis function가 차지하는 영역도 precomputation으로 고려한다.

### Importance Sampling Spherical Harmonics

Importance Sampling 을 통해 구하고자 하는 것은 구 표면 상의 방향 샘플이므로 구면 좌표계를 이용해 2차원으로 표현할 수 있다. 따라서 Importance Sampling 문제는 2D uniformly distribution 에서 뽑은 샘플을 target distribution의 샘플로 warping 하는 문제로 볼 수 있다.

이 논문에서는 SH function 으로부터 Importance sampling을 하기 위해 hierarchical sample warping 을 쓸 것을 제안한다.

**Hierarchical Sample warping**

2D 공간은 쿼드 트리(quad tree)로 표현할 수 있다. 각 쿼드 트리의 노드 마다 네 개의 자식 노드가 있고, 자식 노드는 부모 노드의 영역을 네 개로 쪼갠 영역을 나타낸다. 

Hierarchical Sample Warping은 [2]에서 처음 제안한 방법으로, 각 사분면의 Target density에 맞게 Uniformly distributed sample을 와핑하는 방법이다. 각 사분면 별로 Target density가 주어진다고 가정하자. (아래 그림의 (b)).

- 가로축은 고려하지 않고 세로축만 고려한 marginal distribution 을 구한다. (아래 그림의 경우 위: 80%, 아래 20%).
- 이 marginal pdf 에 맞게 사분면의 경계를 조정한다.
- 위 반, 아래 반 영역의 가로축에 대해 비슷한 방법으로 경계를 조정한다.
- 자식 노드들도 위의 과정을 반복한다.

이처럼 재귀적으로 사분면의 경계를 조절함으로써 Target distribution 을 따르도록 샘플을 와핑(warping)할 수 있다. 

(사분면의 경계를 조절하는 것은, marginal PDF로부터 CDF를 구하고, 이로부터 inverse transform sampling하는 것으로 해석할 수 있다. )

![Goal: (a) Uniformly distributed samples 를 target distribution (c) 에 비례하게 재배치한다.](./image-1.png)

<p class="caption">Goal: (a) Uniformly distributed samples 를 target distribution (c) 에 비례하게 재배치한다.</p>

**Precomputation of SH Basis Function Integration**

위의 내용은 일반적인 2차원 공간에 대해 적용할 수 있는 개념이다. 이 논문에서는 SH를 쓰면 Target density (c)를 pre-integration을 통해 쉽게 계산할 수 있다고 한다. 

SH basis function 은 전체 구 표면을 정의역으로 하는데, 우리가 필요한 것은 각 쿼드 트리 노드에 해당되는 영역의 값이다. 때문에 이 논문에서는 각 쿼드 트리 노드의 영역에 대해 각 SH basis의 spherical integral을 미리 계산한다. 

입력으로 들어온 구면 함수의 SH 계수와 precomputed basis function integral의 weighted sum으로 Localized 적분을 구할 수 있고, 이를 바탕으로 (c)의 target distribution이 만들어진다.

### Thoughts

정리하자면 이 논문은 localized SH 적분 계산을 기반으로 하는 Importance sampling 방법을 제안한다. SH 계수 크기만 고려하지 않고 아예 영역별로 적분을 근사해 pdf로 쓴다. 이렇게 하면 각 basis 함수별로 어떻게 Importance sampling 해야되는지 고려하지 않아도 돼서 장점인 것 같다.

### Further Readings

아래 두 논문은 differentiable rendering 할때 BRDF importance sampling 하는 방법에 관한 논문이다. 이때는 BRDF가 아닌 BRDF의 미분값을 바탕으로 샘플링해야되는데, 미분 값이 음수인 경우가 생겨 골치가 아프다고 한다. 해결 방법을 소개하는 논문이다.

- Monte Carlo Estimators for Differential Light Transport
- Importance Sampling BRDF Derivatives

### References

- [1] Jarosz, Wojciech, Nathan A. Carr, and Henrik Wann Jensen. "Importance sampling spherical harmonics." *Computer Graphics Forum*. Vol. 28. No. 2. Oxford, UK: Blackwell Publishing Ltd, 2009.
- [2] Clarberg, Petrik, et al. "Wavelet importance sampling: efficiently evaluating products of complex functions." *ACM SIGGRAPH 2005 Papers*. 2005. 1166-1175.
- [3] Zeltner, Tizian, et al. "Monte Carlo estimators for differential light transport." *ACM Transactions on Graphics (TOG)* 40.4 (2021): 1-16.
- [4] Belhe, Yash, et al. "Importance sampling brdf derivatives." *ACM Transactions on Graphics* 43.3 (2024): 1-21.
