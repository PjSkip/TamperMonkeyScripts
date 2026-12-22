// ==UserScript==
// @name         Gmail Highway Carrier411 MC badges
// @namespace    shipsierra.highway.gmail
// @version      2026.52.2.1
// @description  Highway and Carrier411 carrier info next to MC numbers in Gmail.
// @author       Ivan Karpenko
// @copyright    2026, ShipSierra.com (Ivan Karpenko)
// @license      Proprietary. Copyright (c) 2026 ShipSierra.com. All rights reserved. Copying or redistribution is not allowed.
// @homepageURL  https://github.com/PjSkip/TamperMonkeyScripts
// @updateURL    https://raw.githubusercontent.com/PjSkip/TamperMonkeyScripts/main/GmailHighwayCarrier411MCBadges.user.js
// @downloadURL  https://raw.githubusercontent.com/PjSkip/TamperMonkeyScripts/main/GmailHighwayCarrier411MCBadges.user.js
// @match        https://mail.google.com/*
// @match        https://www.carrier411.com/*
// @match        https://carrier411.com/*
// @match        https://highway.com/broker/*
// @match        https://*.highway.com/broker/*
// @connect      highway.com
// @connect      www.carrier411.com
// @connect      carrier411.com
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_addStyle
// @grant        GM_setClipboard
// @grant        GM_addValueChangeListener
// @run-at       document-idle
// ==/UserScript==

/**
 * Copyright (c) 2026 ShipSierra.com. All rights reserved.
 * Developer: Ivan Karpenko.
 * Copying, modification, or redistribution of this source is not allowed.
 */

(function () {
  'use strict';
  var CACHE_KEY = 'hwy_mc_cache_v10';
  var C411_CACHE_KEY = 'c411_fg_cache_v9';
  var C411_CLAIM_KEY = 'c411_claim_v1';
  var SETTINGS_KEY = 'hwy_c411_badge_settings_v3';
  var SCRIPT_VERSION = '2026.52.2.1';
  var SCRIPT_TITLE = 'ShipSierra.com Carrier Check on Hwy/C411';
  var ORG_MC_KEY = 'ss_org_mc';
  var ORG_MC_NEED_KEY = 'ss_org_mc_need';
  var NOTES_VER_KEY = 'ss_notes_ver';
  var CACHE_VER_KEY = 'ss_hwy_cache_ver';
  var ADDR_MC_KEY = 'ss_addr_mc_v2';
  var SESSION_HWY_KEY = 'ss_session_hwy';
  var SESSION_C411_KEY = 'ss_session_c411';
  var C411_HOME_URL = 'https://www.carrier411.com/manager/mycarriers.cfm';
  var ADDR_MC_TTL = 24 * 60 * 60 * 1000;
  var CALLOUT_BG = '#fff6d9';
  var CARET_PX = 11;
  var HWY_FAIL_REPLY =
    'Hello,\n\nThanks for your interest in this load.\n\nUnfortunately, you do not pass our Highway.com requirements, so we are unable to proceed.\n\nWe appreciate you reaching out.\n\nBest regards,';
  var RELEASE_NOTES =
    '\u2022 MC lookup window is wide enough for the full results bar on one line\n\u2022 Narrow windows wrap cleanly without a stray divider';
  var HWY_LOGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAHGSURBVHgB7ZZNTsJQEMdnWqWwqwsjyx5BtxJjOQF6AnoDuYF4MkgMuhRPQNlh3LCyBdOOry2B8j4LYWd/m5fMTOf937yPKUBNzX8HTQHRpD1EpGfOPG3eft2UDfHb1YwNXtlGhC+tzmIIGiwwKUTqC0aCucT2KSRHegIDWgHRa9sHblWFKgh5UwqijQDcTY7jBICdBgpPCBVE5RPY+iooBUSjtoeAfZmPEpwK8xMuFal8GrkuHCoAGuCrXLaVCJPZkExlsdk2rBwngEMFIKTK0jU638JkiWWrKpDRU88jYT25vE7R+gA1ocLuqT5g29Zt3S3GvP1MFpwgDgwPhAcHgjY9sGHM26VbwA7fPZwYtqC+7DAKAtjLF8ARKzSRHcYfp+WDSYD05TsRtuRg7211fvcdmoGeUO0iVmJ0QYOzWl1gd7m9MfuHsAEBGLAofZRdw4zonS2A9AuIG80BG4bbfGVnlfKfr39Dla8Zx7q3oJiQa1BbAcrGU4Lt17JcPsGf+0grgm9QuwqoG0/54xDMQcaYcoPKBegaD5d8bowBrBCza1BFBTSNZz+3eXVphSqVG5RV5E2Nfy4bQmNEBZEbelBTU8P4A46qjYFyL5/4AAAAAElFTkSuQmCC';
  var C411_LOGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAC1UlEQVR4nMSWTUwTQRTHZ5cWqkAopAoVFA2CihEwaow1ICSGg0D0oKLx4MFEL3Iw4SAYY4gQ4sfJePOgXvwIEBWDMR4Uw4cGjdHwWTCBgBJaU8XWUtvd7vp/W7M0bS3hsOs7/Dp9b2by/pl5b9ZQd+sUY2xi1s7+bUFRjvJIbCnLz9oE8kxjM3yeG8cPx3Mxw6FMOSUNn/83aE23gmvSc0D3ghu0fx0FjXxixFr7LPm1VxA/LAZFcNv6ErDlxDUw2ZQaMcfrIx2tbc1gz3A3bcovbqu5Au5AS2nMgBAQwMrt1WD9wQvgT28AvN7eC844f4A5Gcng6ard4LqsdPBqB+l4NvAUTOATdFJQFifc1dgNTjt/gYdbO0DB71ejkt+rju+erwVL8rPBo601oMvjYrrcoqgCCIp0cyqLq5V/FG560E9+iWqCNxrJLfgolkD5ZaaZwK7+IVVBedF+sK33vi4KuOgS5qjzZJqzVMebiTkwxUBTZUVfqBPJEs0szKWZVbZC0PGdTiV1BdWKLMvsf1Uyp+KvyXLMxaFTsVrSGNU8jc0ppsUNlOT1OAMuLKMg5SITR78Mqf4jtnyw8+2Ymlgor2yLGaw/VgG2vfwA7tycCzrm6cx4TpdKNsjKnQkI1GdKt5SDeavpJbIV7FMnXay1gdMO6j/vxmYUH2UmiKT1Sc8gWLO3GPT4PGDnQDtoMq5keigI9byGQ01gxdbKiPCUc1Id3z5HtT00+Q3sG5kCC9dawNKiDeqcszfPgEmJdJdkpVq076YuN2WUkWqJGS67RG+ZOTkDPL7nJLhj4y6wwEp1Oz47Ar6fGADv9d4BA8orEm7aK5CjqtS9MA82P6JXbHD6U0RUFMSYGxk4Y0y/vgpeDb8Abzy/AgbEAFu+SVGLtFcgKR3x8uNGsM/+GkwyGJdcFhTiRaWwL1ftFTQ8rGN0Wz6y5ZskcHGieauoB2uu4A8AAAD//1ZDwTcAAAAGSURBVAMARiLtUypmc+4AAAAASUVORK5CYII=';
  var SET_LOGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAd4klEQVR42u2cd5yV1bnvv2u9726z95Q9jQFGGaQozUbHRPAoehMJFgTJTWzR2BLRaM4xtjOMmkuiNyfXSDzJTTQxGJKIaXotETwwIiOgYA0RKQMMZQpT955d3rLW/WOXKQxNMcn93P0b9oeZXd613udZT/utZ23IIYcccsghhxxyyCGHHHLIIYcccsghhxxyyCGHHHLIIYcccsghhxxyyCGHEw7xzzQXrTWLFy8WW7ZsEQBjx44VW7Zs0StWrHABtNZiwYIF8v9lga9YsUIB+p9iMlprMX/+fGPmzJnm/68WYP4jhJ5ZxUIIF3Azr02dOnVQQ0ND4ZmTJo1qb2sRZ4w/Y0xzW9uGPzz77OsA11xzTUVjY+PUhJNwvdIrAFxcwMAwDHBTl3JdFwxSz9EzQmYgA8AwSLoxLNfFMAx8mBiGgeu6ODjp58GHL3399DWs1FUMrwGu0Xv66QuDQeo6Li5G+kmttRBC2BdccMEbd999dyTtffTfVQHz5883egt96tSpg0aMGH1uWVnJuWVlJZPLBw06tThcFCovLzf9/gAlJaW89OILXbt37Dht06ZNB4YNG/bMAw/cf77jukghEEKg0QgECAlaZ26WtIL7Kx8NKFwMYZIn/fiED4XC0haOdhEIPNKDBxOlFXEdJ6EsJAIpJVopNALZ/9ro1Hg6NW5qrNTcdFralpXkpz/9yRLg3urqaqOmpsb5eylAaq0RQrj19fX+h5cs+WJpOHz5KcOHXzxm7NiikSNHEA6H8Xg8CEBp3GQyicdjqpGjRhVMmzZt/KZNmw5UVFSMGjFipAso4FPHgo/tHayMvsEHsS3ssxuJ2N2Y0qTUKOIUXxWTg2cyNTSRQgpOhAwcwAwEguUAs2bNoqam5rN3QfPnzzdWrFjhCiE499xzv/jM8uU1V1x22aSJZ59FuLgErV1lWbbq7o5Jx7GFUi5aC0MpRSgUkkJI/frrr0cAXO1aSikjkUwIQxrHpQBHuwRlHg4Of2h/kadalrMp+g6ddhQBGMJIWRLgaoXCxRQmlf7BfDE8mxvLr2Zs4FSSbhKlFYYw0McQSzPWaBiGltIwtNb23ysGiHTUd0tLh466+pqF3519wQXzp0+fTigUVPF4XLe1HZSu60oQUgiBlBm/LVFKIYTQoVBIlpWF8wFQSCklhjSQ8tjl72qXoCePD2J/4+49NazuWIepJXlGHqXe4l5OJDPxlCq01rTaHfzkwC/5Xeuf+ObgG/i3wd/EixdLWUhx7HOQUmIYEtHPL34mKV11dbUUQmghpL5kzpwb/seSxW/e853vzJ99wfmuEKiWloMyEokaSmkhpURKQc+0+vhvVVBQyJgxE0an5H/8abOrXfymn+fanueiLVdQ215H2Cgk3wxlX089FCr9cLWLo11cFB5hUuIpxlUuNbsf4fJt19LsHMQnvSitjls26rPOgqqrq+VDDz2ktNbeW7/5jce/fOWVN06aNAmlXKe1rc1UygFxaBBLmSsgRB8pe71eOiMRBfR8Rhyf8JcdXMHNO+4iQIAiswBHu8eetaFxtINEUu4pY2XbGi6zruYPpz5NuVmKrW3k8axj1VcF8kQL/8EHH1RKqeBdd9310jduueXGKVOmOIlEQkciUdN1XaSUAwq/1x1n/abWGo/HQywadVNW0cdIji58w8/KjjV8c+fdBEUQjzSPS/j9FWFrm1KzhM3R9/najkUkdTKd5Rx7XdU/dJ1ABWhRU1OjtNbBu+6864VFi247/5RTqpxYLGomEnGhtcJID54R8GE1kL4hpRQej8Gw4Sefml75eqAg1/96Go1Hemi0m1m06x6kkphCfiKXIRCYwsj6+4wSVrbXsmT/Y3ilF6XUUe6plwH0m4N5ooqrxYsXi7q62Xmnn376nxctuv280tISJ5GwzEQiiRS9lq+WfYR8JIZEa41hePD5/OUDrZfeN51Oc9M3qfEaBo/sf5ydsd2UekpwtPOJhG9rh3Ynild6Ccq8rEsqMYt4ovEpLg9fzBl540m6SSTykNrjEAU47om3gMWLFxs1NTVqyNAhP/nGrbecX1ZWYltW0kwk4vSdT2YJi14PmX70/rtHqKZpYFmWPaCABrhZhcInvWyNbee3B/9IoVHwKYRvU+4p5ZHhi7kwPIu4SiDTxZ8hDLqdGEubnszOQxxDcJJSnFgLmDlzpllTU+PMvfTSf7/l5pu/WlJSbHd0dHr6rlB9HLyfRvRK74QAV2l5HNaIMATPtT1Pq91GqVn8ify+FJKYG+fRU2qYUzybayuu5MzN/0LEiWAKE1e75MsQr3asZmdiN8O9J2Np6+gBuV/6bJ6AIsu5+uqrL7vmmqtrpk6d5nR1dZqFhYX9fHp/19I73Tz0edd1IV36e70evB7TATCkOKoVGMLAdm1Wdb6ephmOn3g0hclBu5WvD76KOcWzAdgUeZ+IE+1TgJnSpNlqpbarjlPKh6EclaohhPjsybh0xuNefPHF413lPhWJRPWyZ54xvB5T2LaFYZjodEaTMTulVIaD6qME0plEJtDl54fShRhCSoPOrkhpml/RR86xNT7hZUdyFzsS9fiEd8DgKBBIIXEHsAxDSKJuNxOCY/jusPvQaPYnG7lh2x24uHgw+ihVABu7N3MdXz6sW0zNQQ+Yhn5SBYiamhpWr15t/vDxpcukN6/oh4//2O1qbzVM00O4tJSCgiKU61K/cwdev5+y0nK8fl+vyYjMP9AaaUi2bd3KFZddxrx5lxOJdGIYHmEYBkMHDxmhlBJP/OcT6qhlvwG7k3vocLoIijxUv9In49vjboJ8I9QnjRQIlE4RaEtHfp9CswCN5vad93HAaqLYDPeJJxqNKUx2JnahVIqe+LvQ0TNnzjTWrl3r/PCHj/3g8xdcdGa4tMx56Y/PmT7Tw7CRozhn1vlYySTKcfjTc79BAmdPmUrVyFFYtoXEAJFSgtYKn9fHjm1bMbTi5ptvwjQ9DBpUgRACn89LKBR0hBD8+Iknjho/AA66bTjaOWQ1CgRJnWSwt4IJeWOo7axDoZDIbGBtsQ/ycNW9TMufBMDj+3/O860vU+YpPSSYa60xkLSrTuI6nmVW+wfj3m5WSvPTZUEzZ840a2trndmzZy8Yf/akOwZXnuysWfWq2dLYhC8Q5IyJU4hEukhaFknLwrEdHMfBsm2SySRWwiJpJUgmkySTCSzLojvWzYa6N7js0ksJBAJ0d0ewrDjJZJxkMolSShyuAhvIxVjaPoKL8vHrU3/C78b8nIer7qXD6UQKiSkMOpxOLgyfx51DbwXg3egH1Ox+lLBZNKC7ylqUslOB/rDZtTgsGSGP1+/X1tY6X5o9e3jl8JE/Hj3udPXXD9+Xe+t34PF6mDRjBqbHzPjvviSX6EnUhMgEKo3fH2Drhx9QUVrMhRddSFdXF6ZpIEQqp5ZSZm/KMMQRC7AMgiIvQ6f1EVQqw4KgkQfADRVf5e7KRbTabbhaUewJ86MRSzCEpFvFuHX7v2Fr+7DMp0Cg0OTJAF7hOaaKWH0KKkLU1NQwf/58I1Q++JlJU2eUdra38s76Oiml5NTx46k8aRjJZDLLVArZU1CJdNDVgmyxZBgmse4of31vM9dcfRWGNA5ZIUKIXgtIHjELEmkjGeQtwyf7ZkCalLtIKIt5W65lW3wnAA9V3cPXK66iKdHAf5zyIKf4hyEQLN79CG9H36XACB129SNSlEeZWUJA+g//viOIXB6P3xdCKNvV3ztj8tQZ/mDQWf/GWplMJCgqLuXMSdOIxbr70sRap3aIeqWZmZVrejz4fD5e+8vLTJs6mWnTphKNRtKfF+n40N+ExRFTUCFSO1aneKso8xRja6ePP1ZoAtLPzsRurvzoehqtZgC+P7yaJ0/7CfNLLwHgxbaVPLH/SUrT1zhSsebgMCZwKghxSMAf0E3KT6CAjN+fM2fOnJFjxn178EnDnA/f3Ww27WvA9HiYPONzqdUmenJgrXWWIxFCY5gmfr+fQF4eXq+PzrY2fv+b5ZQVhlh02zeIRruR0ugjZCH659T6iFWwQGBpm0GeMibkjSWRrlz7k3Rhs5CPYttZ+NENRNwoQSOPr1V8BYXigNXE7TvuxSf9HJ3e0ZjC4Jz8KT37COLItYo8oj0cxu+vWbPGnTt37pDSwUP/96jTxumm/Xvlh+9sAq0ZPXYc5YMqsBKJnlzaMPD5/fj9fqQhkVISi0ao37GdjXVvsOrF53nr9dXMPu9zfP/7S3AcF8tKorXqV6DpPlRGbyKrr//vReChEFLwpfBFuLgD0gO2dig2i1jftYmrt95KUlkoncqG7tz5APuSBwhI32FXdEbYCZXklEAV54Sm4Cr3mNJQpZzjU8CWLVuEEEKH8oueOnvy9MFCSLXhjdelchyKSss5a/J0XKXID+WTF8hLFTJdXdRv+5iNb67jYEszyUSCAw27aNmzg6ElBZz3+Wl89SsLGTtmDK+88goffPD+MVWP8ig8UOo9qY6EL4UvYnTeCOJuAnkYJZR6inmh9S/cs+shutwIP298hj+3vkzYU3RU+sIQBlEVY2HJ5YQ9RVjaOsYKWB97HTBz5kxzxYoVzpy5c++cMHHyRcH8Amdd7WrTSSYoLC7mjImT6exsp7nxAK0Hm+lobcVKJgj4fZSWlDBu9HAqwvkMGTqUyspKkskEUkp8fh9+X4BwOMzYsWMJBAIo1+mVRcg+fr3nD9mvshSHdEBIkSq0is0wiyq+zq077yYgAqgBfLmtHco8pTzVuJwX21bSareRf6Sgm52dJO7GGRkYztfLvoqjnGz7SX8L7a8UKT3HpoAMz3PttV+fYSt7SVdHu1u3ttY4sLeByspKuro6eevNNzANSXlZKaOqhnPy56ZSXlaOz+cjaSWxkjYbujagtSYcDlNUVEg4XExeXhDTNFHKwbYtbDvZJ3hn3Yvuv1t7FBIufbOGMLCUxTVlX+bFjlW80vYaJWZ4wICqUASkn4N2Kx7hOepoIv2TIMnDJ91DmbeUuBPH7FdgHc4a+j9tHoHf10uXLq347W9/t7yktNT73tvrlWmYYsb0qYwefSojTqli8OAhBEMhbNumra2Vg60HaW5uwjBNCgvDjBw5ikg0ysgRIxg7bhyRSASlFJaVxLKSCJEJtLJX8O2bOh5uB0xrccjN9F51Go2JYGnV9/hC4kp2xnZTZBYcVgmeY8jjBQJDGDTZzdx/0l1cXjyHuJPAEPKYGd/+gX1ABcyaNcuora11vnHbbf/r0f/5yLCVf3nVOedzM8wzzjgTKQWdnREaGvbw0cdbiXXH8Xq9lJYWM7zqFMrKylIuRSm8Ph/mh+8Ti8WIRqNYloWUsldpnimmRB+3kinSDjfrlNJ6fj9kR0yniD1LOQz1DuZ3I59k/ravsSNeT4kZxtHuIcI+mvANYeBql2anhW8NuYXqof9Kwk1iSHlIoO9tjcfNBWVcz8QpUy5ZuGDBgnh3zJk8ZYo5bdoMOjs7WbduLdFojIqKCsaOGUtFxSDy8vKQ0sC2bRzHRSmVUoDHg98fIJAXJBQKYRhGvw2J3pVtqnpWSpNMWgNW8kof/ib7K0JrjSEkCTfBmMAoXh7zW26u/zYr29eQL/Pxp7OcTAfb4Va8THfcdTpd+E0fj1bVcEfFTSRdK12tiGPaKDpcO7TZP+VcvHixmjNnztC5l1zyn16vj61bP5Lz5s2nvb0dr9fL7NkXEgyGUMqlu7ubaDRCR0cHlmXjODaOk+J+bNvB6/Wxfft22tvbSSTiJBLxtAXIQ6gEKSWu6xIMBhk+vCr9ev9Zqz7Cz5T1A1lBD1lmkFAJTvIM5c+jl7G06Ul+3PgkexJ78QkvfuFPNWX16sbQOuWWbG0Tc1P+fVb4HP596LeZGppIwk1kY8GR2iAH3LFzj0BHp1NOdfsdd3xv2vRpg9fWrnWvvuorhpAGfr+PlpZmGhsbaWlpIR6P4zipVSuFwDQ9eLwmHo8HmW6cCgZDJJOJtGU4OI6LlD08Ucb9pPLjVOWbEqpO1wAia02Z1Mh1XVzXPYRTya5ZMfDWZcyNIRDcUXYTVxTO4dn2P/N/2l7lb/GP6XQ6sZXTk4MJgV/6GewtZ1r+JK4svpTZBbPwCJNoMoohjWPehM8sDsMwtBBC9edazP4thJdffvkFF1988Vffe+dd95K5c43de/awc+dOCgryaW5qJpRfwMknnUxhUSHFxSWEQiFM04MQAtu2saxURqO1JhgM4jgOgwYNYuzYscRisQFWRV9/r5RLMpkADJRyME2TUH4I0zRdj+nFMAyCweCn2kat9A7lztCt3HnSrRygma3WdvYm9hNRUUxMSjxhRviGcao5Cj++Pp8NEfqkwxqAtF07OJACxLPPPqumT58eqKoa/h/79x/QZ5x+ulhdW8vaug007t/LXd+6nS/NnUs8HicQCGBZSbZt28bOnbuIxWIUFRUxcuQITqo8iUTCIpGIozXE4zFisRjd3d29FKD7ZQ2i136wQEqB4zjk5eXJhoYG1r6+dvRV1163euXKVcP27t2H3++XrutiSInH6+216iVKudhWEq1BpLvu+lub1gqFwhQGXuHFKzzZvVwHQSMR9lHPSvUKSW2lY0EPN5XauFEIwOv1pXb/erXSpKr6nm5p13UoKSmJIURja1vHHwCeeOIJnVVAmmhz5l057wtVw6smTJ482d2wfr3x9nsfkpcX4IH772XMaafR0tJCYUEBGzZs5Omnn2bjxo0cPHgQy7bx+XwMHVLJhRddyHXXXUtpSUl6EmRp5Wy/fj/iPBMTMiSc47jk5eVx8OBB7r//ATqjsYCtxCzLsqlbvxGlNF6vBzuRpKmpkda2gziOQzAYorx8EOGSYlyV4qJkhk3VpJrFxaENXH2CcHazLvNDtsW8N6XsMU1QiqamRtpaMzLwUlZWTll5BQqwLQvDNB3Hts2C/NDjf/7j76sBG1I9s4fEgIryITOvueZqvau+Xm/c9C6F4SImnj6WCePH09TURHFxmOeff54HH3yI+l27cGy7j59raW5m68dbefutt3jooQc5++yzcBw1AHeTbuPI7or1POe6LnnBIC3NTdx73/3Ekg7hkhIcx3EDgYARyAvg8/rY17CHdze/TXt7e3YOzbqRht31DKk8iYmTp+IP5OG6NkKmD0mkGn4HjBta9y9F9AANBCLdLOah7WAL77y7ieampuy+t1aavXv2UDF4CGdPmkxxcQWOk+qmDxcXdQoh7DFjxni3bNli9aFXZs2alfJHpulHa7F+/UaKyweB6zBz5kxaW1spKipkXd2bPPDv1Wzfvh3bsrKC72E9Bd3RCGvXvs59991HS0szPp/3MAEr1QOkdY9AMllQS3Mz99x7P/GkQ0FhAbZlgdZGyu0Y7Nz2MatfW0l7e3u2gs62MwJ7du/itVdfJhaNoDU4to3rOCilskG8J5i7OI6D6zq4TvrhOn1ez3zOtm2EkDQe2M9rK1+hqbExO75SmY0nwb59e1n5l5dpbWlGCLBtG9dyTK21KCsrU4cl44QQwnFcDhxoYteObUyceBY+nx+A7u5unvjxE+zevbtPGjhp0iTmzZvH8OHDcdPHfZLJJHVvvskvf/Er/H4/rutmT6dkd03QfeqrtM+nqamRe+69j6TtUlBYiG3ZPRSDaRLp6uStjeuzVLVSiokTJ3LppZdy8sknZ+fQ1dXF5rffwuPxaCGEc6SHlNI5hve4hmG4jm2x8c112LaTPdI0btw4LrnkEkaMGJEdP5FIsHH9m6C1ltJw0u0QekCCcc2aNRmqNBLtjnDFFZdy2y03ct6smUSjUfLz83nn3XfYuHEDynWzN//II4+watUqfvGLX1BXV8e1117bM4F4nFdXrWL/gf1ZK9BKD0grKKXIz8+nqbmZe+67H8tV5BcU4th2qplXSjRgmgY7tn2cXokCwzB47LHHeO2113j66aepq6tj4cKF2Tk0NOyh8cB+YZoeU2tMnXK5qYdO/a/BRGAKIUwhhAmi5z293mfbtiGlNOp3bCcajWaFf//997N27Vp+9avU+Lfddlt2/I6Odhp215te0zBRynfUSvjjjz7e0tXZQVXVcGzLwrJtpNBIKfnggw9pb2/HkAaucrniiiv41re+xYEDB1BKEQgEWLJkCWvXrmXHjh0A7Nu7l+3btjN+7Pi0Fah0vq971QJgmib1u+qprl6M7WqCoRDd3dFU8M6wnIaBazs0NzVmlbZw4UJuueWW7BxCoRCPPvoo69ato6GhQQMi2tXRWjlkyKpoZ0QLmapsRdpfK61ASKRMJwpph5BaJwpUqkXF0UqXlZUO9hhmsrOj/TwhhNd1Xc4991zuueceOjo6cFwHn8/Hww8/TN26OjZt3qSFEKL1YEvn6NEjX83Ly3s17e5VbW3twAooLCw2ah76rvJ5/RqttJHaHBcg2LV7t/L5fETtiASYMWMGiUQi20Iej8cJh8OcddZZWQUkknG1ek2t+PjjbZheL1qlOJpM1pHqs0xVwXv37aWrs4tgKERnezuk40vmPaVlZSjDIJm0sonsjBkziMfj6PQ5glgsRmFhARMmjKehoUEJIQzbst9Y/utfLXQc91PVDl6vl2Qy6Rl96ql7tNYVgJ42fZpQSmG7Dh6Ph0QySSgYYvKUyWzavEkJIYxINPLeM8ueudJNn+Csqak5tBArLy/XAKWl5Zvrd22XrhISBCQdHNdVhiFwXSVFdr9WU19fj9frxXGcPplQQ0NDNqFzHVd6vD4cLYl1x5HSSG/b9ZTuqZOEUF4xhIohJ/W5Xt8OCNDKRUqRzVf27NmTijGOg0QgpMBVmn379mU+p/MLC4K27ZhCCMH8+YoVKz5JH5Sora1VgF9rHc9Mq6GhQXi8HpTr4gqJVhrDMNizZ0923n6f3+M4jiEWL9b0E35WAemcVPz0p0vfnjdv/n2RaPR2V6mAEMITDOb5AYrDRR+OHDHS2Lx502lCCL18+XJ55ZVXMnnyZOLxOMFgkJ/97Ge89dZbSCmVEEKOHDlyhWEYZ3RHuyuF0EpmCZd06pdRp9YkY7E0Wd6LI8qkhzpVPHm9HorC4WAkEtFSSrFs2TIWLFjA6RMmEE8kCOWHePxHj/P+++8jhNCGYQqPx/OylNIBTNK59/Ei7TIMj8cTGX/66e8AVVJK9cLzL8jV/7Wa2bNn093dTTAU4vfPPcdrr72GEEJr0CUlJe8ZhuGilDnACaWBCezHn3685LmnnguEQiHv+RdeODKRSJhXXHbZGz/4wQ/+27Jly34Xi8VswFNSUsL111/P8OHD2bBhA8uWLUMppbXWbll5ufPrZ589vaO5ufmFVasKS0XQdbyOiKfXT4A4BNK/ZZ4rDhAA4pkneiGZ7JAjRox31q1bd/XLL7+8xHEcW2vtqaio4Prrr6eyspL169ezbNmydIhQevDgIdbSpY+Pnjdv3t70QWn9aU973nTTrZcsX77sT5FIxAY8BQUF3HDDDYwaNYr33nuPX/7ylyQSCQ24JSUl5vXX33zOI498ty7z+WMa6Ai7TuZZZ038g5RSA1b6wHWGYFJCCAewQ6GQPu+8874Dn81J+/Hjx7+eFuYhc0ifx3ULCgr1nDlzbk15nvnGiRm9WmqtjZkzZz7r9Xoz4zsDjG95vV49e/ZFj6erf+O4vqwjvVpEdXU148aNEyuAsX/9q66pqdFa64KJEyf+5m9/+9sXBlqpRUVFTJ0+/YevvPTSvwohdHV1NSfoEIhesGCBXLFihXrzzffLb7jhv6/YsWP75xO9ujH6zGHq9Jo1a/5rcTKZlAOZ/ic9hgVCaK1DEydOXLp9+/arurq6Bhg/zPjxE55cu7b2xvSx1BP2BR0CwOfzMXfu3OvGTxi/YejQodFBFRXWsGHDOqZNm7Zq0aJFc4SQn/k3vGitjYsvvviWUaNG1VVWVnYPGlSRHDasqnXK1Kkvf/OOO/7lszqGq9Olu8/n48Ybb7xu7LixtVVVVfGKwYOdysrK9vHjx6+66aZbF/j9/s/mG2l0L+4gEAjw0ksvVT722GMj6uvrK3oNavAZf+FH5ne/38/zzz9/8mOPPTZi+/YD5T6f7zOfQ3p8AeD1eamrqxv5ox/99LQ333x/UK/xxWf9dUAD3aA4cf72mCzhHzqH9DjiHyiD1DZmdXW17L0q/974R8/hn0EGOeSQQw455JBDDjnkkEMOOeSQQw455JBDDjnkkEMOOeSQQw455JBDDjnk0Av/F3j61DqTYOC5AAAAAElFTkSuQmCC';
  var SEARCH_URL = 'https://highway.com/broker/carriers/search-results?q=';
  var C411_URL = 'https://www.carrier411.com/manager/companydetail.cfm?docket=';
  var HWY_LOGIN_URL = 'https://highway.com/broker/login';
  var C411_LOGIN_URL = 'https://www.carrier411.com/';
  var API_SEARCH_BASE =
    'https://highway.com/monitor/api/v1/carriers/global_search?page=1' +
    '&q%5Bs%5D=legal_name_search+asc';
  var MC_GAP = '[\\s\\u00a0\\u2007\\u202f\\u200b\\u200c\\u200d\\ufeff\\-#.:\\uFF1A]*';
  var MC_FILL = '(?:is|no|num(?:ber)?)?';
  var MC_LEAD = '^[\\s\\u00a0\\u2007\\u202f\\u200b\\u200c\\u200d\\ufeff\\-#.:\\uFF1A]*';
  // Digits of one MC may be split by nbsp / zero-width characters (signature pills); a normal space still separates.
  var MC_DSEP0 = '[\\u00a0\\u2007\\u202f\\u200b\\u200c\\u200d\\u2060\\ufeff]?';
  var MC_RE = new RegExp('\\bMC' + MC_GAP + MC_FILL + MC_GAP + '([0-9](?:' + MC_DSEP0 + '[0-9]){3,7})(?!' + MC_DSEP0 + '[0-9])', 'gi');
  var MC_TEST = new RegExp('\\bMC' + MC_GAP + MC_FILL + MC_GAP + '[0-9]{4,8}(?![0-9])', 'i');
  var MC_AFTER_RE = new RegExp('\\b([0-9](?:' + MC_DSEP0 + '[0-9]){3,7})' + MC_GAP + 'MC\\b', 'gi');
  var MC_AFTER_TEST = new RegExp('\\b[0-9]{4,8}' + MC_GAP + 'MC\\b', 'i');
  var MC_ASK = /\bmc(?:\s*(?:#|no\.?|num(?:ber)?))?\b|\bmotor\s*carrier\b/i;
  var BARE_MC_REPLY = /^\s*#?\s*([0-9]{5,8})\s*\.?\s*$/;
  var BARE_RATE_REPLY = /^\s*\$?\s*([1-9]\d?,\d{3}|[1-9]\d{2,4})\s*\$?\s*[.!?]?\s*$/;
  var HWY_CHECK =
    "data:image/svg+xml,%3csvg%20width='13'%20height='13'%20viewBox='0%200%2013%2013'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cpath%20fill-rule='evenodd'%20clip-rule='evenodd'%20d='M6.30466%2012.2119C9.35139%2012.2119%2011.8212%209.74201%2011.8212%206.69529C11.8212%205.8144%2011.6148%204.98173%2011.2476%204.24303L6.49714%208.99348L5.93988%209.55074L5.38262%208.99348L2.95534%206.56621L4.06986%205.45169L5.93988%207.32171L10.3341%202.92748C9.32739%201.8513%207.89458%201.17871%206.30466%201.17871C3.25794%201.17871%200.788086%203.64857%200.788086%206.69529C0.788086%209.74201%203.25794%2012.2119%206.30466%2012.2119Z'%20fill='%2354C774'/%3e%3c/svg%3e";
  var HWY_X =
    "data:image/svg+xml,%3csvg%20width='13'%20height='13'%20viewBox='0%200%2013%2013'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3ccircle%20cx='6.5'%20cy='6.5'%20r='5.5'%20fill='%23E11D48'/%3e%3cpath%20d='M4.2%204.2L8.8%208.8M8.8%204.2L4.2%208.8'%20stroke='%23fff'%20stroke-width='1.55'%20stroke-linecap='round'/%3e%3c/svg%3e";
  var MC_END = new RegExp('MC(?:\\b' + MC_GAP + MC_FILL + MC_GAP + ')$', 'i');
  var MC_NEXT = new RegExp(MC_LEAD + '([0-9]{4,8})(?![0-9])');
  var NUM_END = /([0-9]{4,8})[ \u00a0\u2007\u202f\u200b]*$/;
  var MC_ONLY = new RegExp(MC_LEAD + 'MC\\b', 'i');
  var MC_PUNCT = new RegExp('^[\\s\\u00a0\\u2007\\u202f\\u200b\\u200c\\u200d\\ufeff\\-#.:\\uFF1A]*$');
  var USPS_ST = {
    AL: 1, AK: 1, AZ: 1, AR: 1, CA: 1, CO: 1, CT: 1, DE: 1, FL: 1, GA: 1,
    HI: 1, ID: 1, IL: 1, IN: 1, IA: 1, KS: 1, KY: 1, LA: 1, ME: 1, MD: 1,
    MA: 1, MI: 1, MN: 1, MS: 1, MO: 1, MT: 1, NE: 1, NV: 1, NH: 1, NJ: 1,
    NM: 1, NY: 1, NC: 1, ND: 1, OH: 1, OK: 1, OR: 1, PA: 1, RI: 1, SC: 1,
    SD: 1, TN: 1, TX: 1, UT: 1, VT: 1, VA: 1, WA: 1, WV: 1, WI: 1, WY: 1,
    DC: 1, PR: 1, VI: 1, GU: 1, AS: 1, MP: 1
  };
  function looksLikeZipNumber(text, digitStart, digits) {
    if (String(digits || '').length !== 5) return false;
    var s = String(text || '');
    if (/^\d{5}-\d{4}\b/.test(s.slice(digitStart))) return true;
    var before = s.slice(Math.max(0, digitStart - 48), digitStart);
    var m = before.match(/(?:^|[^A-Za-z])([A-Za-z]{2})\s+$/);
    if (!m) return false;
    return !!USPS_ST[m[1].toUpperCase()];
  }
  function looksLikePhoneNumber(text, digitStart, digitEnd, digits) {
    var s = String(text || '');
    var d = String(digits || '');
    var before = s.slice(Math.max(0, digitStart - 44), digitStart);
    var win = s.slice(Math.max(0, digitStart - 18), Math.min(s.length, digitEnd + 18));
    if (
      /(?:\bfax|\btele?(?:phone)?\b|\bphone\b|\bph\b|\bcell\b|\bmobile\b|\boffice\b|\bext(?:ension)?\b|\bpager\b|\bsms\b)\s*[:.#]?\s*$/i.test(
        before
      )
    ) {
      return true;
    }
    if (/\d{3}[-.\s]\d{3}[-.\s]$/.test(before) && d.length === 4) return true;
    if (/\(\d{3}\)[-.\s]*\d{3}[-.\s]$/.test(before) && d.length === 4) return true;
    if (/\+?1[-.\s]\d{3}[-.\s]\d{3}[-.\s]$/.test(before) && d.length === 4) return true;
    if (d.length <= 4 && /\d{3}[-.\s]\d{3}[-.\s]\d{4}/.test(win)) return true;
    if (d.length <= 4 && /\(\d{3}\)[-.\s]*\d{3}[-.\s]\d{4}/.test(win)) return true;
    return false;
  }
  function looksLikeDollarAmount(text, digitStart, digits) {
    var s = String(text || '');
    var before = s.slice(Math.max(0, digitStart - 28), digitStart);
    if (/\$\s*$/.test(before)) return true;
    if (/\brates?\s*[:.\-#]?\s*$/i.test(before) && String(digits || '').length <= 5) return true;
    return false;
  }
  // "DOT 3456789 MC 123456", "USDOT# 3456789", "US DOT No. 3456789": the number right after a DOT
  // label is the DOT, even when the next word is "MC" (which made it look like "3456789 MC").
  var DOT_BEFORE = /(?:\bUS[\s\u00a0.]*|\b)DOT[\s\u00a0]*(?:(?:#|:|\uFF1A|\.|-|no\.?|num(?:ber)?)[\s\u00a0]*)*$/i;
  function looksLikeDotNumber(text, digitStart) {
    var before = String(text || '').slice(Math.max(0, digitStart - 24), digitStart);
    return DOT_BEFORE.test(before);
  }
  function isFalseMcNumber(text, digitStart, digitEnd, digits) {
    if (looksLikeDotNumber(text, digitStart)) return true;
    // ZIP+4 extension: the "1234" in "75201-1234".
    if (String(digits || '').length === 4 && /\d{5}-$/.test(String(text || '').slice(Math.max(0, digitStart - 6), digitStart))) {
      return true;
    }
    return (
      looksLikeZipNumber(text, digitStart, digits) ||
      looksLikePhoneNumber(text, digitStart, digitEnd, digits) ||
      looksLikeDollarAmount(text, digitStart, digits)
    );
  }

  var HWY_FIELD_META = {
    assessment: { label: 'Pass / Fail', source: 'Highway rules_assessment.summary.overall_result' },
    units: { label: 'Power units', source: 'Highway equipment_portfolio.total_observed_power_units' },
    safety: { label: 'Safety (BASIC)', source: 'Highway sms_basics.unsafe_driving_measure (Unsafe Driving)' },
    alerts: { label: 'Identity alerts (ID OK / DB)', source: 'Highway identity_alerts  -  open alerts and type' },
    cargo: { label: 'Cargo INS', source: 'Highway active motor truck cargo policy limit' },
    bipd: { label: 'Auto INS', source: 'Highway active automobile liability limit' },
    gl: { label: 'Gen Liab Ins', source: 'Highway active commercial general liability aggregate limit' },
    connection: { label: 'Connected / Not connected', source: 'Green Connected only if Highway status is onboarded/connected. Any other status (Connect, connecting, none) is a red No Connect pill.' },
    dnu: { label: 'Do Not Use (DNU)', source: 'Highway Do Not Use switch (connection.status do_not_dispatch)' },
    domain: { label: 'Email domain match', source: 'Green check: exact Highway email, or same unique company domain. Public (Gmail/Yahoo/iCloud): Unmatched (yellow) if Highway has that brand but a different address; Bad email (red) if Highway does not. Unique domain with no match: Domain Mismatch (red).' },
    truckPlate: { label: 'Truck plate', source: 'Green check if a truck plate in the email is on this carrier\'s Highway equipment list. Red if it is not.' },
    trailerPlate: { label: 'Trailer plate', source: 'Green check if a trailer plate in the email is on this carrier\'s Highway equipment list. Red if it is not.' },
    truckVin: { label: 'Truck VIN', source: 'Green check if a truck VIN in the email is on this carrier\'s Highway equipment list. Red if it is not.' }
  };
  var C411_FIELD_META = {
    fg: { label: 'FreightGuard (FG 8/12/26)', source: 'Carrier411 Reported Items date' },
    loss: { label: 'Freight loss', source: 'Carrier411 unjustified loss of freight. Shown only when reported.' },
    rating: { label: 'Safety rating (SAT/COND/UNSAT)', source: 'Carrier411 Safety Rating' },
    related: { label: 'Related companies (Related cos)', source: 'Carrier411 "Related companies detected" on the company page' }
  };

  GM_addStyle(
    '.hwy-mc-wrap{display:inline-block;white-space:nowrap;vertical-align:middle;}' +
      '.hwy-mc-link{color:#1a73e8;text-decoration:underline;font-weight:600;cursor:pointer;' +
      '-webkit-user-select:text;user-select:text;}' +
      '.hwy-mc-hit,.hwy-c411-hit{display:inline-flex;align-items:center;gap:4px;cursor:pointer;}' +
      '.hwy-mc-hit:hover,.hwy-c411-hit:hover{opacity:.85;}' +
      '.ss-intel-card .hwy-mc-hit:hover,.ss-intel-card .hwy-c411-hit:hover{opacity:1;}' +
      '.hwy-mc-logo{display:block;width:calc(16px * var(--ss-z,1));height:calc(16px * var(--ss-z,1));object-fit:contain;flex-shrink:0;border-radius:3px;}' +
      '.hwy-mc-pill{display:inline-flex;align-items:center;gap:3px;border-radius:999px;padding:1px 6px;font-weight:700;border:1px solid transparent;white-space:nowrap;}' +
      'a.hwy-mc-pill{text-decoration:none;cursor:pointer;}' +
      '.hwy-mc-pill.ss-fail-mail{position:relative;padding-right:16px;overflow:visible;cursor:pointer;}' +
      '.hwy-mc-pill.ss-fail-mail .ss-fail-mail-ico{position:absolute;top:-7px;right:-7px;width:16px;height:16px;display:block;pointer-events:auto;overflow:visible;cursor:pointer;}' +
      '.ss-intel-msg .hwy-mc-hit,.ss-intel-msg .hwy-c411-hit,.ss-intel-msg .ss-intel-pills{overflow:visible;}' +
      '.hwy-mc-pill .hwy-check,.hwy-mc-pill .hwy-x{width:calc(13px * var(--ss-z,1));height:calc(13px * var(--ss-z,1));display:block;flex:none;}' +
      '.hwy-mc-fail{background:#F8D0D6;color:#9B1B30;border-color:#F0A8B4;}' +
      '.hwy-mc-partial{background:#D1E7DD;color:#0F5132;border-color:#A3CFBB;}' +
      '.hwy-mc-pass{background:#D1E7DD;color:#0F5132;border-color:#A3CFBB;}' +
      '.hwy-mc-wait{background:#EEF2F6;color:#4B5563;border-color:#D0D7DE;}' +
      '.hwy-mc-units-ok{background:#D1E7DD;color:#0F5132;border-color:#A3CFBB;}' +
      '.hwy-mc-units-low{background:#F8D0D6;color:#9B1B30;border-color:#F0A8B4;}' +
      '.hwy-mc-fg{background:#F8D0D6;color:#9B1B30;border-color:#F0A8B4;}' +
      '.hwy-mc-nofg{background:#EEF2F6;color:#5B6B7C;border-color:#D0D7DE;}' +
      '.hwy-mc-basic-mid,.hwy-mc-unmatch{background:#FEF08A;color:#713F12;border-color:#CA8A04;}' +
      '.hwy-mc-conn{background:rgba(248,198,23,.28);color:#92400E;border-color:#F8C617;}' +
      '.hwy-mc-noconn{background:#F8D0D6;color:#9B1B30;border-color:#F0A8B4;}' +
      '.hwy-mc-dnu{background:#F8D0D6;color:#9B1B30;border-color:#E11D48;font-weight:800;}' +
      '#ss-hwy-c411-set-wrap{display:inline-flex;align-items:center;justify-content:center;flex:none;position:relative;' +
      'z-index:auto;margin:0 4px 0 0;vertical-align:middle;}' +
      '#ss-hwy-c411-set-btn{width:64px;height:36px;min-width:64px;min-height:36px;border-radius:18px;cursor:pointer;flex:none;' +
      'display:inline-flex;align-items:center;justify-content:center;position:relative;margin:0;padding:0 4px;' +
      'background:transparent;border:0;outline:none;z-index:auto;box-sizing:border-box;color:#5f6368;overflow:visible;}' +
      '#ss-hwy-c411-set-btn:hover{background:rgba(60,64,67,.08);}' +
      '#ss-hwy-c411-set-btn .ss-set-icon{display:block;width:50px;height:50px;pointer-events:none;object-fit:contain;background:transparent;}' +
      '.ss-mc-badge{position:absolute;top:-5px;right:-4px;min-width:16px;height:16px;padding:0 4px;border-radius:999px;' +
      'background:#d93025;color:#fff;font:700 10px/16px -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;' +
      'text-align:center;pointer-events:none;z-index:2;box-shadow:0 0 0 2px #fff;' +
      'animation:ss-mc-pulse 2.6s ease-in-out infinite;}' +
      '@keyframes ss-mc-pulse{0%,100%{background:#d93025;}50%{background:#ea4335;}}' +
      '.ss-intel-host{display:block;margin:1px 0 0;padding:0;text-align:right;max-width:100%;}' +
      'tr.ss-intel-tr td{padding:7px calc(2px + var(--ss-time-pad, 0px)) 1px 0 !important;text-align:right !important;vertical-align:top;' +
      'border:0 !important;outline:none !important;box-shadow:none !important;width:100% !important;max-width:100% !important;' +
      'box-sizing:border-box !important;overflow:hidden !important;}' +
      '.ss-intel-msg{display:inline-flex;flex-direction:column;align-items:flex-end;gap:0;width:auto;max-width:100%;' +
      'box-sizing:border-box;margin:0 0 0 auto !important;padding:0;float:none !important;overflow:hidden;' +
      'font:11px/1.25 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;color:#202124;}' +
      '.ss-intel-msg:not(#ss-intel-bar){max-width:100%;min-width:0;}' +
      '.ss-intel-msg:not(#ss-intel-bar) .ss-intel-card{max-width:100% !important;min-width:0;width:auto;}' +
      '.ss-intel-msg:not(#ss-intel-bar) .ss-intel-row,.ss-intel-msg:not(#ss-intel-bar) .ss-intel-pills,' +
      '.ss-intel-msg:not(#ss-intel-bar) .hwy-mc-hit,.ss-intel-msg:not(#ss-intel-bar) .hwy-c411-hit{max-width:100%;flex-wrap:wrap;}' +
      '.ss-intel-msg:not(#ss-intel-bar) .ss-intel-name{max-width:36ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}' +
      'tr.ss-intel-tr td,.ss-intel-host{max-width:100% !important;overflow:hidden !important;}' +
      '.ss-intel-msg .ss-intel-min{display:block;position:relative;align-self:flex-start;flex:none;width:12px;height:12px;min-width:12px;' +
      'margin:0 0 2px 0;padding:0;border:0 !important;border-radius:50%;background:transparent;box-sizing:border-box;' +
      'cursor:pointer;outline:none;box-shadow:none;line-height:0;font-size:0;}' +
      '.ss-intel-msg .ss-intel-min svg{display:block;width:12px;height:12px;pointer-events:none;}' +
      '.ss-intel-msg .ss-intel-head{display:flex;flex-direction:row;align-items:center;gap:6px;align-self:flex-start;margin:0 0 2px 0;max-width:100%;min-width:0;}' +
      '.ss-intel-msg .ss-intel-head .ss-intel-min{margin:0;}' +
      '.ss-intel-msg .ss-intel-row .ss-intel-min{display:inline-block;align-self:center;vertical-align:middle;margin:0 6px 0 0;}' +
      '.ss-intel-msg .ss-intel-head-name{font-weight:600;color:#202124;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;}' +
      '.ss-intel-msg .ss-intel-min:hover{filter:brightness(.94);}' +
      '.ss-intel-msg .ss-intel-min:focus-visible{box-shadow:0 0 0 2px rgba(26,115,232,.45);}' +
      // Concept 3 V1 card: white, 1px #dadce0 hairline, three-layer soft shadow.
      '.ss-intel-msg.ss-v1-host:not(#ss-intel-bar){padding:1px 10px 12px 10px;}' +
      '.ss-intel-msg .ss-intel-card{display:flex;flex-direction:column;align-items:flex-start;gap:calc(3px * var(--ss-z,1));margin:0;' +
      'padding:calc(4px * var(--ss-z,1)) calc(12px * var(--ss-z,1)) calc(5px * var(--ss-z,1)) calc(9px * var(--ss-z,1));border:1px solid #dadce0 !important;border-radius:calc(14px * var(--ss-z,1));min-width:0;max-width:100%;' +
      'width:max-content;background:#fff;text-align:left;box-sizing:border-box;outline:none !important;' +
      'font:500 calc(12px * var(--ss-z,1))/calc(16px * var(--ss-z,1)) Roboto,Arial,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;' +
      'box-shadow:0 1px 2px rgba(60,64,67,.16),0 6px 14px rgba(60,64,67,.14),0 14px 28px -8px rgba(60,64,67,.16) !important;}' +
      '.ss-intel-msg .ss-intel-card.ss-risk,.ss-intel-msg .ss-intel-card.ss-ok,.ss-intel-msg .ss-intel-card.ss-warn{background:#fff !important;border-color:#dadce0 !important;}' +
      '.ss-intel-msg .ss-intel-row{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:4px;margin:0;min-height:20px;}' +
      '.ss-intel-msg .ss-intel-name{font-weight:800;font-size:calc(13px * var(--ss-z,1));letter-spacing:.2px;color:#111;white-space:nowrap;max-width:36ch;overflow:hidden;text-overflow:ellipsis;}' +
      '.ss-intel-msg .ss-intel-card .ss-intel-mc{font-size:calc(12px * var(--ss-z,1));font-weight:800;color:#0b57d0;background:#e8f0fe;border-radius:999px;padding:0 calc(7px * var(--ss-z,1));}' +
      '.ss-intel-msg .ss-intel-card .ss-intel-rate{font-size:calc(13px * var(--ss-z,1));font-weight:700;color:#000;margin-left:0;}' +
      '.ss-intel-msg .ss-intel-card .ss-intel-phone{font-size:calc(13px * var(--ss-z,1));font-weight:500;color:#202124;white-space:nowrap;font-variant-numeric:tabular-nums;text-decoration:none;cursor:pointer;}' +
      '.ss-intel-msg .ss-intel-card .ss-intel-phone:hover{text-decoration:underline;}' +
      '.ss-phone-match{display:inline-flex;align-items:center;margin-left:3px;font-weight:800;font-size:12px;line-height:1;cursor:default;}' +
      '.ss-phone-ok{color:#1a6d38;}' +
      '.ss-phone-bad{color:#b91c1c;}' +
      '.ss-intel-msg .ss-intel-card .ss-intel-sep{color:#80868b;margin:0 2px;}' +
      '.ss-intel-msg .ss-intel-card .ss-copy-btn{padding:3px 3px;margin:0 2px 0 0;}' +
      // Concept 3 V1 tints (secondary pills) and solid verdict / FG pills.
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill.hwy-mc-pass,.ss-intel-msg .ss-intel-card .hwy-mc-pill.hwy-mc-partial,.ss-intel-msg .ss-intel-card .hwy-mc-pill.hwy-mc-units-ok,.ss-intel-msg .ss-intel-card .hwy-mc-pill.hwy-mc-nofg{background:#e3f1e8;color:#2e7d4f;border-color:#c3e0cc;}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill.hwy-mc-fail,.ss-intel-msg .ss-intel-card .hwy-mc-pill.hwy-mc-units-low,.ss-intel-msg .ss-intel-card .hwy-mc-pill.hwy-mc-noconn,.ss-intel-msg .ss-intel-card .hwy-mc-pill.hwy-mc-fg{background:#f6e3e0;color:#9c3a33;border-color:#ecd0cb;}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill.hwy-mc-basic-mid,.ss-intel-msg .ss-intel-card .hwy-mc-pill.hwy-mc-unmatch,.ss-intel-msg .ss-intel-card .hwy-mc-pill.hwy-mc-conn{background:#fbf0da;color:#9a6712;border-color:#f0dcaf;}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill.hwy-mc-wait{background:#f1f3f4;color:#5f6368;border-color:#e3e6e8;}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill.ss-verdict.hwy-mc-pass{background:#2e7d4f;color:#fff;border-color:#2e7d4f;}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill.ss-verdict.hwy-mc-fail{background:#b3433a;color:#fff;border-color:#b3433a;}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill.ss-verdict.hwy-mc-partial{background:#c98a1a;color:#fff;border-color:#c98a1a;}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill.ss-verdict:hover{filter:brightness(.94);}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill.ss-fgbad{background:#b3433a;color:#fff;border-color:#b3433a;height:calc(24px * var(--ss-z,1));font-size:calc(13px * var(--ss-z,1));font-weight:800;line-height:calc(22px * var(--ss-z,1));padding:0 calc(11px * var(--ss-z,1));letter-spacing:.04em;box-shadow:0 1px 3px rgba(32,33,36,.3);}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill .hwy-check,.ss-intel-msg .ss-intel-card .hwy-mc-pill .hwy-x{order:-1;}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-hit + .hwy-c411-hit{border-left:1px solid #dadce0;padding-left:10px;margin-left:4px;}' +
      '.ss-intel-msg .ss-intel-card .ss-intel-pills{display:inline-flex;flex-wrap:wrap;align-items:center;gap:calc(6px * var(--ss-z,1));min-height:calc(24px * var(--ss-z,1));}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-hit,.ss-intel-msg .ss-intel-card .hwy-c411-hit{gap:calc(6px * var(--ss-z,1));}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill{box-sizing:border-box;height:calc(20px * var(--ss-z,1));font-size:calc(12px * var(--ss-z,1));line-height:calc(18px * var(--ss-z,1));padding:0 calc(8px * var(--ss-z,1));}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill.ss-verdict{height:calc(24px * var(--ss-z,1));font-size:calc(13px * var(--ss-z,1));font-weight:800;line-height:calc(22px * var(--ss-z,1));padding:0 calc(11px * var(--ss-z,1));letter-spacing:.06em;' +
      'text-transform:uppercase;box-shadow:0 1px 3px rgba(32,33,36,.3);}' +
      // Envelope (reply link) sits just right of the FAIL pill, same 16px size, never over the pill edge.
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill.ss-verdict.ss-fail-mail{padding-right:9px;margin-right:0;}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill.ss-verdict.ss-fail-mail .ss-fail-mail-ico{position:static;top:auto;right:auto;margin:0 0 0 2px;flex:none;}' +
      '.ss-intel-msg .ss-intel-card .hwy-mc-pill.ss-fgok{height:18px;font-size:11px;font-weight:500;line-height:16px;padding:0 7px;}' +
      // Summary mode: MC numbers and rates in the email text stay plain text (no inline badges/links).
      'html.ss-mode-sum .hwy-mc-wrap,html.ss-mode-sum .hwy-mc-wrap .hwy-mc-link,html.ss-mode-sum .ss-rate-wrap{display:inline !important;color:inherit !important;' +
      'background:none !important;border:0 !important;padding:0 !important;margin:0 !important;font:inherit !important;text-decoration:none !important;' +
      'cursor:auto !important;box-shadow:none !important;border-radius:0 !important;outline:none !important;pointer-events:none !important;white-space:inherit !important;vertical-align:baseline !important;}' +
      'html.ss-mode-sum .hwy-mc-wrap .hwy-mc-badges{display:none !important;}' +
      '.ss-intel-msg{--ss-z:var(--ss-bar-zoom,1);zoom:1;}' +
      // 1.9: the bar is our own overlay on <body> (never inside Gmail's tree), pinned by script geometry.
      '#ss-intel-bar.ss-sum-bar{display:flex !important;flex-direction:column;align-items:flex-end;width:max-content;max-width:min(calc(100vw - 16px), var(--ss-bw, calc(100vw - 16px)));box-sizing:border-box;' +
      'position:fixed !important;top:auto;right:8px;left:auto !important;z-index:4;float:none !important;visibility:hidden;' +
      'margin:0 !important;padding:0;border:0;background:transparent;overflow:visible;pointer-events:none;}' +
      '#ss-intel-bar .ss-intel-card,#ss-intel-bar .ss-sum-more{pointer-events:auto;}' +
      '#ss-intel-bar .ss-intel-card{max-width:var(--ss-bw,calc(100vw - 16px));}' +
      '#ss-intel-bar.ss-sum-bar{flex-direction:row !important;align-items:flex-start;justify-content:flex-end;gap:6px;transition:none !important;animation:none !important;}' +
      '#ss-intel-bar *{transition:none !important;}' +
      '#ss-intel-bar .ss-sum-list{display:flex;flex-direction:column;align-items:flex-end;gap:4px;min-width:0;flex:0 1 auto;}' +
      '#ss-intel-bar .ss-sum-more{align-self:flex-start;margin:3px 0 0;padding:0;border:0;background:transparent;color:#1a73e8;font:11px/16px Roboto,Arial,sans-serif;white-space:nowrap;flex:none;cursor:pointer;}' +
      '#ss-intel-bar .ss-sum-more:hover{text-decoration:underline;}' +
      '#ss-intel-bar .ss-intel-card{flex-direction:row !important;flex-wrap:nowrap;align-items:center !important;gap:calc(7px * var(--ss-z,1));padding:calc(1px * var(--ss-z,1)) calc(9px * var(--ss-z,1)) calc(1px * var(--ss-z,1)) calc(6px * var(--ss-z,1));border-radius:calc(12px * var(--ss-z,1));box-sizing:border-box;max-width:var(--ss-bw,calc(100vw - 16px));min-width:0;font-size:calc(12px * var(--ss-z,1));line-height:calc(16px * var(--ss-z,1));}' +
      '#ss-intel-bar.ss-sum-wrap .ss-intel-card{flex-wrap:wrap !important;align-items:flex-start !important;row-gap:3px;}' +
      '#ss-intel-bar .ss-intel-card .ss-intel-row{display:flex;flex-wrap:nowrap;flex:0 0 auto;min-width:0;min-height:0;gap:2px;}' +
      '#ss-intel-bar .ss-intel-card .ss-intel-row > *{flex:none;}' +
      '#ss-intel-bar .ss-intel-card .ss-intel-row > .ss-intel-name{flex:0 0 auto;min-width:0;max-width:36ch;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}' +
      '#ss-intel-bar .ss-intel-card .ss-intel-name,#ss-intel-bar .ss-intel-card .ss-intel-mc,#ss-intel-bar .ss-intel-card .ss-intel-rate{font-size:calc(12px * var(--ss-z,1));font-weight:600;}' +
      '#ss-intel-bar .ss-intel-card .ss-intel-phone{font-size:calc(12px * var(--ss-z,1));font-weight:400;}' +
      '#ss-intel-bar .ss-intel-card .ss-intel-phone:hover{text-decoration:underline;}' +
      '#ss-intel-bar .ss-intel-card .ss-intel-note{display:none;}' +
      '#ss-intel-bar .ss-intel-card .ss-intel-pills{display:flex;flex-wrap:nowrap;flex:none;min-height:0;gap:calc(4px * var(--ss-z,1));}' +
      '#ss-intel-bar .ss-intel-card .hwy-mc-hit,#ss-intel-bar .ss-intel-card .hwy-c411-hit{gap:calc(4px * var(--ss-z,1));flex:none;}' +
      '#ss-intel-bar .ss-intel-card .hwy-mc-hit + .hwy-c411-hit{padding-left:calc(7px * var(--ss-z,1));margin-left:1px;}' +
      '#ss-intel-bar .ss-intel-card .hwy-mc-pill{height:calc(17px * var(--ss-z,1));font-size:calc(10.5px * var(--ss-z,1));font-weight:600;line-height:calc(15px * var(--ss-z,1));padding:0 calc(6px * var(--ss-z,1));}' +
      '#ss-intel-bar .ss-intel-card .hwy-mc-pill.ss-verdict{height:calc(19px * var(--ss-z,1));font-size:calc(10.5px * var(--ss-z,1));font-weight:700;line-height:calc(17px * var(--ss-z,1));padding:0 calc(8px * var(--ss-z,1));letter-spacing:.04em;}' +
      '#ss-intel-bar .ss-intel-card .hwy-mc-pill.ss-fgbad{height:calc(19px * var(--ss-z,1));font-size:calc(10.5px * var(--ss-z,1));font-weight:700;line-height:calc(17px * var(--ss-z,1));padding:0 calc(7px * var(--ss-z,1));}' +
      '#ss-intel-bar .ss-intel-card .ss-copy-btn{padding:2px 2px;margin:0;}' +
      '#ss-intel-bar.ss-tiny .ss-intel-card{padding:0 7px 0 5px;gap:5px;font-size:11px;line-height:14px;}' +
      '#ss-intel-bar.ss-tiny .ss-intel-card .ss-intel-name,#ss-intel-bar.ss-tiny .ss-intel-card .ss-intel-mc,#ss-intel-bar.ss-tiny .ss-intel-card .ss-intel-rate,#ss-intel-bar.ss-tiny .ss-intel-card .ss-intel-phone{font-size:11px;}' +
      '#ss-intel-bar.ss-tiny .ss-intel-card .hwy-mc-pill{height:calc(14px * var(--ss-z,1));font-size:calc(9.5px * var(--ss-z,1));line-height:calc(12px * var(--ss-z,1));padding:0 calc(5px * var(--ss-z,1));}' +
      '#ss-intel-bar.ss-tiny .ss-intel-card .hwy-mc-pill.ss-verdict,#ss-intel-bar.ss-tiny .ss-intel-card .hwy-mc-pill.ss-fgbad{height:calc(15px * var(--ss-z,1));font-size:calc(9.5px * var(--ss-z,1));line-height:calc(13px * var(--ss-z,1));padding:0 calc(6px * var(--ss-z,1));}' +
      '#ss-intel-bar.ss-tiny .ss-intel-card .ss-copy-btn{padding:1px;transform:scale(.85);}' +
      '#ss-intel-bar.ss-min .ss-intel-card .ss-intel-phone,#ss-intel-bar.ss-min .ss-intel-card .ss-intel-sep,#ss-intel-bar.ss-min .ss-intel-card .ss-intel-rate,#ss-intel-bar.ss-min .ss-intel-card .hwy-c411-hit,#ss-intel-bar.ss-min .ss-intel-card .hwy-mc-pill:not(.ss-verdict),#ss-intel-bar.ss-min .ss-intel-card .ss-copy-btn{display:none !important;}' +
      '#ss-intel-bar.ss-tight .ss-intel-card{padding:0 6px 0 4px;gap:4px;}' +
      '#ss-intel-bar.ss-tight .ss-intel-card .ss-intel-row{gap:1px;}' +
      '#ss-intel-bar.ss-tight .ss-intel-card .ss-intel-pills{gap:3px;}' +
      '#ss-intel-bar.ss-tight .ss-intel-card .hwy-mc-pill{padding:0 5px;}' +
      '#ss-intel-bar.ss-tight .ss-intel-card .hwy-mc-pill.ss-verdict{padding:0 6px;}' +
      '#ss-intel-bar.ss-tight .ss-intel-card .hwy-mc-hit + .hwy-c411-hit{padding-left:5px;margin-left:0;}' +
      '#ss-intel-bar.ss-tight .ss-intel-card .ss-copy-btn{padding:1px;}' +
      '#ss-intel-bar.ss-short .ss-intel-card{padding:0 6px 0 4px;gap:4px;}' +
      '#ss-intel-bar.ss-short .ss-intel-card .ss-intel-pills{gap:3px;}' +
      '#ss-intel-bar.ss-short .ss-intel-card .hwy-mc-pill[data-ss-short]{font-size:0 !important;}' +
      '#ss-intel-bar.ss-short .ss-intel-card .hwy-mc-pill[data-ss-short]::after{content:attr(data-ss-short);font-size:10.5px;}' +
      '#ss-intel-bar.ss-thin .ss-intel-card{padding-top:0;padding-bottom:0;}' +
      '#ss-intel-bar.ss-thin .ss-intel-card .hwy-mc-pill{height:calc(14px * var(--ss-z,1));line-height:calc(12px * var(--ss-z,1));}' +
      '#ss-intel-bar.ss-thin .ss-intel-card .hwy-mc-pill.ss-verdict,#ss-intel-bar.ss-thin .ss-intel-card .hwy-mc-pill.ss-fgbad{height:calc(15px * var(--ss-z,1));line-height:calc(13px * var(--ss-z,1));}' +
      // 1.11: ss-short trims gaps so all pills stay visible down to ~560px.
      '#ss-intel-bar.ss-short .ss-intel-card .ss-intel-sep{margin:0 1px;}' +
      '#ss-intel-bar.ss-short .ss-sum-more{font-size:10px;}' +
      '#ss-intel-bar .ss-intel-card .ss-intel-row > .ss-intel-name{min-width:28px;}' +
      '#ss-intel-bar.ss-short .ss-intel-card .ss-copy-btn,#ss-intel-bar.ss-tight .ss-intel-card .ss-copy-btn{width:12px;padding:0;}' +
      '#ss-intel-bar.ss-short .ss-intel-card{padding:0 4px 0 3px;gap:2px;}' +
      '#ss-intel-bar.ss-short .ss-intel-card .ss-intel-pills,#ss-intel-bar.ss-short .ss-intel-card .hwy-mc-hit{gap:2px;}' +
      '#ss-intel-bar.ss-short .ss-intel-card .ss-intel-row{gap:0;}' +
      '#ss-intel-bar.ss-short .ss-intel-card .hwy-mc-pill{padding:0 3px;}' +
      '#ss-intel-bar.ss-short .ss-intel-card .hwy-mc-pill.ss-verdict{padding:0 4px;}' +
      '#ss-intel-bar.ss-short .ss-intel-card .hwy-mc-hit + .hwy-c411-hit{padding-left:3px;margin-left:0;gap:2px;}' +
      '#ss-intel-bar.ss-short .ss-intel-card .ss-intel-sep{margin:0;}' +
      '#ss-intel-bar.ss-short .ss-intel-card .ss-intel-mc{font-size:11px;}' +
      '#ss-intel-bar.ss-short .ss-intel-card .ss-copy-btn svg{width:10px;height:10px;}' +
      '#ss-intel-bar.ss-short .ss-intel-card .ss-intel-row > .ss-intel-name{min-width:8ch;}' +
      '#ss-intel-bar.ss-sum-bar.ss-short{gap:3px;}' +
      '#ss-intel-bar.ss-short .ss-sum-more[data-ss-chip]{font-size:0 !important;padding:0 3px;}' +
      '#ss-intel-bar.ss-short .ss-sum-more[data-ss-chip]::before{content:attr(data-ss-chip);font-size:10px;}' +
      '.ss-copy-btn{display:inline-flex;align-items:center;justify-content:center;box-sizing:content-box;' +
      'width:16px;height:18px;padding:3px 8px 3px 10px;margin:0 1px 0 -4px;' +
      'border:0;background:transparent;color:#5f6368;cursor:pointer;flex:none;vertical-align:middle;line-height:0;' +
      'transition:color .12s ease,transform .12s ease;}' +
      '.ss-copy-btn:hover{color:#1a73e8;}' +
      '.ss-copy-btn.ss-copied{color:#15803d;}' +
      '.ss-copy-btn.ss-copied svg{animation:ss-copy-pop .28s ease;}' +
      '@keyframes ss-copy-pop{0%{transform:scale(1)}40%{transform:scale(1.25)}100%{transform:scale(1)}}' +
      '.ss-intel-msg .ss-intel-mc{color:#1a73e8;font-weight:700;cursor:default;}' +
      '.ss-intel-msg .ss-intel-rate{color:#1a73e8;font-weight:800;margin-left:6px;white-space:nowrap;}' +
      '.ss-rate-wrap{color:#1a73e8;font-weight:700;text-decoration:underline;cursor:pointer;' +
      '-webkit-user-select:text;user-select:text;}' +
      '#ss-hwy-c411-panel .ss-set-ver{font:700 11px/18px inherit;color:#92400e;flex:none;white-space:nowrap;margin-left:8px;}' +
      '.ss-notes-pill{margin-left:8px;padding:1px 8px;border-radius:999px;border:1px solid #dadce0;background:#eef3fb;' +
      'color:#1a73e8;font:600 11px/18px inherit;cursor:pointer;flex:none;}' +
      '.ss-notes-pill:hover{background:#d3e3fd;}' +
      '.ss-org-box{margin:10px 4px 8px;padding:10px 10px 8px;border:1px solid #c5ced6;border-radius:10px;background:#e6ebf0;}' +
      '.ss-org-box p{margin:0 0 8px;font-size:12px;line-height:1.4;color:#5f6368;}' +
      '.ss-org-box-need{background:#fff6d9;border-color:#e8c547;box-shadow:0 0 0 2px rgba(232,197,71,.35);}' +
      '.ss-org-box-need p{color:#7a4e00;font-weight:700;}' +
      '.ss-login-notes{margin:8px 12px 0;display:flex;flex-direction:column;gap:6px;}' +
      '.ss-login-note{display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid #e8c547;border-radius:10px;background:#fff6d9;}' +
      '.ss-login-note .ss-login-lab{flex:1;font-size:12px;font-weight:700;color:#7a4e00;line-height:1.3;}' +
      '.ss-login-note .hwy-mc-logo{width:16px;height:16px;flex:none;}' +
      '.ss-login-note .hwy-mc-pill{cursor:pointer;}' +
      '.ss-login-note.ss-login-done{border-color:#7cc68a;background:#e7f6ea;}' +
      '.ss-login-note.ss-login-done .ss-login-lab{color:#1d6b2c;}' +
      '.hwy-mc-pill.ss-login-action{background:#e8f0fe !important;color:#1967d2 !important;border:1px solid #aecbfa !important;font-weight:600;cursor:pointer;}' +
      '.hwy-mc-pill.ss-login-action::before{content:"\\1F511\\00a0";font-size:10px;}' +
      '#ss-hwy-c411-mc-badge.ss-badge-paused{background:#FEF08A !important;color:#713F12 !important;font-weight:700;letter-spacing:-1px;}' +
      '.hwy-mc-pill.ss-partial-click{cursor:pointer;text-decoration:underline dotted;}' +
      '.ss-partial-pop{position:absolute;z-index:2147483646;background:#fff;border:1px solid #dadce0;border-radius:8px;box-shadow:0 4px 14px rgba(60,64,67,.25);padding:8px 10px;font:12px/1.45 Roboto,Arial,sans-serif;color:#202124;width:260px;}' +
      '.ss-partial-pop b{display:block;margin-bottom:4px;font-size:12px;color:#b06000;}' +
      '.ss-partial-pop ul{margin:0;padding:0;}' +
      '.ss-partial-pop li{margin:2px 0 2px 14px;}' +
      '.ss-partial-pop a{color:#1a73e8;text-decoration:none;font-weight:500;display:inline-block;margin-top:6px;}' +
      '.ss-ign-list{margin:8px 0 2px;font-size:12px;}' +
      '.ss-ign-title{font-weight:700;color:#3c4043;margin:0 0 4px;}' +
      '.ss-ign-row{display:flex;align-items:center;gap:8px;padding:2px 0;}' +
      '.ss-ign-mc{font-weight:700;color:#1a73e8;min-width:78px;}' +
      '.ss-ign-why{color:#5f6368;flex:1;}' +
      '.ss-ign-x{padding:1px 8px;border:1px solid #dadce0;border-radius:6px;background:#fff;font:12px inherit;cursor:pointer;color:#3c4043;}' +
      '.ss-ign-x:hover{background:#f1f3f4;}' +
      '.ss-ign-empty{color:#5f6368;}' +
      '.ss-signout-note{margin:8px 0 0;font-size:12px;line-height:1.4;color:#5f6368;}' +
      '.ss-org-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}' +
      '.ss-org-row b{font-size:13px;}' +
      '.ss-org-mc{width:88px;padding:5px 8px;border:1px solid #dadce0;border-radius:6px;font:13px inherit;background:#fff;}' +
      '.ss-org-warn{margin:6px 0 0;font-size:12px;color:#b45309;}' +
      '.ss-org-err{margin:6px 0 0;font-size:12px;color:#b91c1c;}' +
      '.ss-org-ok{margin-left:6px;padding:4px 10px;border:0;border-radius:6px;background:#1a73e8;color:#fff;font:600 12px inherit;cursor:pointer;}' +
      '.ss-org-no{margin-left:4px;padding:4px 8px;border:1px solid #dadce0;border-radius:6px;background:#fff;font:12px inherit;cursor:pointer;}' +
      '#ss-ss-callout{position:fixed;z-index:2147483646;width:380px;max-width:calc(100vw - 24px);box-sizing:border-box;' +
      'padding:14px 16px 14px;background:' +
      CALLOUT_BG +
      ';color:#202124;border:1px solid #e8c547;border-radius:10px;' +
      'box-shadow:0 8px 28px rgba(15,23,42,.22);font:13px/1.4 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;}' +
      '#ss-ss-callout .ss-co-x{position:absolute;top:6px;right:6px;width:28px;height:28px;border:0;border-radius:50%;' +
      'background:#f4e4a8;cursor:pointer;font-size:16px;line-height:28px;color:#3c4043;}' +
      '#ss-ss-callout h4{margin:0 34px 6px 0;font-size:13px;line-height:1.35;font-weight:800;white-space:nowrap;}' +
      '#ss-ss-callout .ss-co-ver{margin:0 34px 8px 0;font-size:12px;font-weight:700;color:#92400e;}' +
      '#ss-ss-callout .ss-co-body{white-space:pre-wrap;overflow-wrap:break-word;max-width:100%;color:#3c4043;font-size:12px;line-height:1.45;}' +
      '#ss-ss-callout .ss-co-caret{position:absolute;width:0;height:0;border:' +
      CARET_PX +
      'px solid transparent;}' +
      '#ss-ss-callout .ss-co-field{display:flex;align-items:center;gap:6px;margin-top:10px;}' +
      '#ss-ss-callout .ss-co-field input{width:100px;padding:5px 8px;border:1px solid #dadce0;border-radius:6px;font:13px inherit;background:#fff;}' +
      '#ss-ss-callout .ss-co-go{margin-top:10px;padding:6px 12px;border:0;border-radius:6px;background:#1a73e8;color:#fff;font:600 12px inherit;cursor:pointer;}' +
      '#ss-ss-callout .ss-co-err{margin-top:6px;color:#b91c1c;font-size:12px;}' +
      '.ss-intel-msg .ss-intel-note{color:#9b1b30;font-weight:700;font-size:10px;}' +
      '.ss-intel-msg .ss-intel-pills{display:inline-flex;flex-wrap:wrap;justify-content:flex-start;gap:3px;align-items:center;margin:0;min-width:0;}' +
      '.ss-intel-msg .hwy-mc-hit,.ss-intel-msg .hwy-c411-hit{display:inline-flex;align-items:center;gap:3px;flex-wrap:wrap;min-width:0;}' +
      '.ss-conn-tip.ss-conn-tip-wrap{white-space:pre-line;max-width:380px;}' +
      '.ss-conn-tip{position:fixed !important;left:0;top:0;z-index:2147483000;pointer-events:none !important;background:#fff;border:1px solid #c5ced6;border-radius:10px;' +
      'padding:8px 10px;font:400 12px/17px Roboto,Arial,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;color:#202124;white-space:nowrap;' +
      'box-shadow:0 1px 2px rgba(60,64,67,.16),0 8px 20px rgba(60,64,67,.18);}' +
      '.ss-conn-tip .ss-tip-head,.ss-fast-tip .ss-tip-head{display:block;font-weight:800;color:#111;margin:0 0 3px;}' +
      '.ss-fast-tip{position:fixed;z-index:2147483647;max-width:380px;padding:8px 10px;border-radius:10px;box-sizing:border-box;' +
      'background:#fff;border:1px solid #c5ced6;color:#202124;font:400 12px/17px Roboto,Arial,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;' +
      'white-space:pre-wrap;pointer-events:none;' +
      'box-shadow:0 1px 2px rgba(60,64,67,.16),0 8px 20px rgba(60,64,67,.18);}' +
      '.ss-fast-tip .ss-tip-hwy{display:inline-block;margin-top:3px;padding:1px 6px;border-radius:4px;background:#fbf0da;color:#202124;font-weight:600;}' +
      '.ss-auth-card{position:fixed;z-index:2147483646;pointer-events:none;background:#ffffff;color:#1f2328;border:1px solid #dadce0;border-radius:10px;padding:11px 14px;font:400 11.5px/1.5 Roboto,Arial,sans-serif;box-shadow:0 6px 18px rgba(60,64,67,.18);max-width:470px;white-space:normal;text-align:left;box-sizing:border-box;}' +
      '.ss-auth-card .ss-auth-head{font-weight:700;margin:0 0 4px;font-size:12px;line-height:1.4;}' +
      '.ss-auth-card .ss-auth-head.ss-auth-bad{color:#b91c1c;}' +
      '.ss-auth-card .ss-auth-head.ss-auth-ok{color:#1a6d38;}' +
      '.ss-auth-card .ss-auth-line{color:#1f2328;}' +
      '.ss-auth-card .ss-auth-line b{font-weight:700;}' +
      '.ss-auth-card .ss-auth-foot{color:#5f6368;margin-top:6px;font-size:11px;border-top:1px solid #e5e7eb;padding-top:5px;}' +
      '.ss-auth-card .ss-auth-url{color:#1a73e8;font-weight:600;}' +
      '.ss-auth-card .ss-auth-caret{position:absolute;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;}' +
      '.ss-auth-card.ss-auth-below .ss-auth-caret{top:-6px;border-bottom:6px solid #ffffff;}' +
      '.ss-auth-card.ss-auth-above .ss-auth-caret{bottom:-6px;border-top:6px solid #ffffff;}' +
      '#ss-hwy-c411-panel .ss-lu-row{display:flex;gap:6px;align-items:center;margin-top:10px;}' +
      '#ss-hwy-c411-panel .ss-lu-row input{flex:1;min-width:0;height:28px;padding:0 8px;border:1px solid #c5ced6;border-radius:6px;font:12px inherit;}' +
      '#ss-hwy-c411-panel .ss-lu-row button{height:28px;padding:0 10px;border:0;border-radius:6px;background:#1a73e8;color:#fff;font:700 12px inherit;cursor:pointer;}' +
      '#ss-hwy-c411-panel .ss-lu-err{margin:6px 0 0;color:#b91c1c;font-size:12px;}' +
      '#ss-hwy-c411-panel .ss-lu-err:empty{display:none;}' +
      '#ss-hwy-c411-panel .ss-lu-result{margin-top:8px;width:100%;max-width:100%;min-width:0;overflow:hidden;box-sizing:border-box;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-msg{display:flex !important;flex-direction:column !important;align-items:stretch !important;width:100% !important;max-width:100% !important;min-width:0 !important;overflow:hidden;padding:0 !important;box-sizing:border-box;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-card{position:relative;display:flex !important;flex-direction:column !important;align-items:stretch !important;width:100% !important;max-width:100% !important;min-width:0;overflow:hidden;box-sizing:border-box;padding:6px 8px 7px;gap:4px;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-card.ss-lu-share{padding-right:28px;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-row{display:flex !important;flex-wrap:wrap !important;align-items:center;gap:4px;max-width:100%;min-width:0;overflow:visible;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-name{flex:0 1 auto;min-width:0;max-width:100% !important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-mc,#ss-hwy-c411-panel .ss-lu-result .ss-intel-phone,#ss-hwy-c411-panel .ss-lu-result .ss-intel-sep,#ss-hwy-c411-panel .ss-lu-result .ss-intel-min,#ss-hwy-c411-panel .ss-lu-result .ss-lu-phone{flex:none;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-lu-phone{display:inline-flex;align-items:center;gap:4px;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-phone{font-size:11px;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-copy-btn{display:none !important;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-share-btn{display:inline-flex !important;position:absolute;top:4px;right:4px;margin:0;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-pills,#ss-hwy-c411-panel .ss-lu-result .hwy-mc-hit,#ss-hwy-c411-panel .ss-lu-result .hwy-c411-hit{display:flex !important;flex-wrap:wrap !important;align-items:center;align-content:flex-start;gap:3px;width:100%;max-width:100%;min-width:0;overflow:hidden;box-sizing:border-box;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-pills{width:100%;max-width:100%;}' +
      '#ss-hwy-c411-panel .ss-lu-result .hwy-mc-hit + .hwy-c411-hit{border-left:0;padding-left:2px;margin-left:2px;}' +
      '#ss-hwy-c411-panel .ss-lu-result .hwy-mc-logo{width:calc(14px * var(--ss-z,1));height:calc(14px * var(--ss-z,1));}' +
      '#ss-hwy-c411-panel .ss-lu-result .hwy-mc-pill{height:calc(18px * var(--ss-z,1));font-size:calc(10px * var(--ss-z,1));line-height:calc(16px * var(--ss-z,1));padding:0 calc(5px * var(--ss-z,1));}' +
      '#ss-hwy-c411-panel .ss-lu-result .hwy-mc-pill.ss-verdict,#ss-hwy-c411-panel .ss-lu-result .hwy-mc-pill.ss-fgbad{height:calc(20px * var(--ss-z,1));font-size:calc(10px * var(--ss-z,1));line-height:calc(18px * var(--ss-z,1));padding:0 calc(6px * var(--ss-z,1));}' +
      '#ss-hwy-c411-panel .ss-lu-result .hwy-mc-pill[data-ss-short]{font-size:0 !important;}' +
      '#ss-hwy-c411-panel .ss-lu-result .hwy-mc-pill[data-ss-short]::after{content:attr(data-ss-short);font-size:10px;font-weight:700;}' +
      '#ss-hwy-c411-panel .ss-lu-clear{margin-top:6px;height:24px;padding:0 8px;border:1px solid #c5ced6;border-radius:6px;background:#fff;color:#3c4043;font:600 11px inherit;cursor:pointer;}' +
      '.ss-intel-msg,.ss-intel-msg .ss-intel-card,#ss-intel-bar.ss-sum-bar,#ss-intel-bar .ss-intel-card{width:fit-content !important;max-width:100% !important;}' +
      '.ss-intel-msg{display:inline-flex !important;}' +
      '#ss-intel-bar.ss-sum-bar{display:inline-flex !important;}' +
      '.ss-share-btn{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;margin:0 0 0 4px;padding:0;border:0;border-radius:6px;background:transparent;color:#3c4043;cursor:pointer;flex:none;}' +
      '.ss-share-btn:hover{background:#e8f0fe;color:#0b57d0;}' +
      '.ss-share-btn svg{display:block;width:16px;height:16px;}' +
      '.ss-share-toast{position:fixed;z-index:2147483647;padding:6px 10px;border-radius:8px;background:#202124;color:#fff;font:600 12px/16px Roboto,Arial,sans-serif;pointer-events:none;}' +
      'mark.ss-eq-hi,.ss-rate-wrap.ss-eq-hi{font:inherit;color:inherit;border-radius:2px;padding:0 1px;' +
      'box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);}' +
      'mark.ss-eq-hi-pass,.ss-rate-wrap.ss-eq-hi-pass{background:#86efac;}' +
      'mark.ss-eq-hi-fail,.ss-rate-wrap.ss-eq-hi-fail{background:#fda4af;}' +
      '#ss-hwy-c411-panel{position:fixed !important;top:0 !important;right:0 !important;bottom:0 !important;left:auto !important;' +
      'width:360px !important;max-width:92vw !important;min-width:0 !important;height:100vh !important;height:100dvh !important;' +
      'margin:0 !important;border:0 !important;padding:0 !important;transform:none !important;' +
      'z-index:2147483647 !important;background:#d8dee5 !important;color:#202124 !important;' +
      'box-shadow:-8px 0 28px rgba(15,23,42,.22) !important;display:flex !important;flex-direction:column !important;' +
      'font:13px/1.35 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif !important;' +
      'visibility:visible !important;opacity:1 !important;pointer-events:auto !important;overflow:hidden !important;}' +
      '#ss-hwy-c411-panel:not(.ss-open){right:-380px !important;}' +
      '#ss-hwy-c411-panel.ss-open{right:0 !important;inset:0 0 0 auto !important;}' +
      '#ss-hwy-c411-panel .ss-set-head{display:flex;align-items:center;gap:8px;padding:12px 12px 10px;border-bottom:1px solid #c5ced6;background:#cfd6de;}' +
      '#ss-hwy-c411-panel .ss-set-title{font-weight:700;font-size:14px;flex:1;}' +
      '#ss-hwy-c411-panel .ss-set-close{width:28px;height:28px;border:0;background:#c2cad3;border-radius:50%;cursor:pointer;font-size:16px;line-height:28px;color:#3c4043;}' +
      '#ss-hwy-c411-panel .ss-set-close:hover{background:#b5bec7;}' +
      '#ss-hwy-c411-panel .ss-set-search{margin:8px 12px 6px;padding:6px 10px;border:1px solid #cdd5dc;border-radius:8px;width:auto;font:13px/1.3 inherit;background:#fff;}' +
      '#ss-hwy-c411-panel .ss-set-body{flex:1 1 auto;overflow:auto;overflow-x:hidden;padding:6px 8px;min-height:240px;min-width:0;max-width:100%;box-sizing:border-box;}' +
      '#ss-hwy-c411-panel .ss-set-sec{margin:8px 4px 4px;padding:6px 8px 4px;border:1px solid #c5ced6;border-radius:10px;background:#e6ebf0;}' +
      '#ss-hwy-c411-panel .ss-set-sec-off{background:#fff6d9;border-color:#e8c547;}' +
      '#ss-hwy-c411-panel .cs-r{display:flex;align-items:center;gap:8px;}' +
      '#ss-hwy-c411-panel .cs-r2{margin-top:8px;min-height:28px;}' +
      '#ss-hwy-c411-panel .cs-run{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 10px 0 8px;border-radius:999px;border:1px solid #b9c3cd;background:#fff;color:#3c4043;font:600 12px/22px inherit;cursor:pointer;}' +
      '#ss-hwy-c411-panel .cs-run.cs-paused{background:#1a73e8;border-color:#1a73e8;color:#fff;}' +
      '#ss-hwy-c411-panel .cs-seg{margin-left:auto;display:inline-flex;align-items:stretch;border:1px solid #b9c3cd;border-radius:7px;overflow:visible;background:#fff;height:26px;box-sizing:border-box;flex:none;}' +
      '#ss-hwy-c411-panel .cs-opt{display:inline-flex;align-items:center;justify-content:center;padding:0 10px;min-width:30px;font:600 12px/22px inherit;color:#3c4043;cursor:pointer;border-left:1px solid #b9c3cd;}' +
      '#ss-hwy-c411-panel .cs-opt:first-child{border-left:0;}' +
      '#ss-hwy-c411-panel .cs-opt.cs-on{background:#1a73e8;color:#fff;}' +
      '#ss-hwy-c411-panel .cs-lbl{font-size:12px;font-weight:700;color:#5f6368;padding-left:2px;}' +
      '#ss-hwy-c411-panel .cs-note{margin:4px 2px 2px;font-size:11px;line-height:1.3;color:#5f6368;}' +
      '#ss-hwy-c411-panel .ss-set-hint{margin:2px 6px 8px;font-size:12px;line-height:1.35;color:#5f6368;}' +
      '#ss-hwy-c411-panel .ss-set-sec h3{display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#5f6368;}' +
      '#ss-hwy-c411-panel .ss-set-sec h3 img{width:14px;height:14px;border-radius:3px;}' +
      '#ss-hwy-c411-panel .ss-src-sw{margin-left:auto;display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-size:11px;font-weight:700;letter-spacing:0;text-transform:none;color:#1a73e8;}' +
      '#ss-hwy-c411-panel .ss-src-track{position:relative;width:30px;height:16px;border-radius:9px;background:#1a73e8;transition:background .15s;}' +
      '#ss-hwy-c411-panel .ss-src-knob{position:absolute;top:2px;left:16px;width:12px;height:12px;border-radius:50%;background:#fff;transition:left .15s;}' +
      '#ss-hwy-c411-panel .ss-src-sw.ss-src-off{color:#80868b;}' +
      '#ss-hwy-c411-panel .ss-src-off .ss-src-track{background:#c4c7c5;}' +
      '#ss-hwy-c411-panel .ss-src-off .ss-src-knob{left:2px;}' +
      '#ss-hwy-c411-panel .ss-set-row{display:flex !important;align-items:center;gap:6px;padding:5px 6px;border-radius:6px;cursor:pointer;' +
      'box-sizing:border-box !important;min-height:30px;color:#202124;font-size:13px;line-height:1.25;}' +
      '#ss-hwy-c411-panel .ss-set-row:hover{background:#d0d8e0;}' +
      '#ss-hwy-c411-panel .ss-set-row.ss-hidden-row{display:none !important;}' +
      '#ss-hwy-c411-panel .ss-set-row.ss-set-dragging{opacity:.72;outline:2px dashed #1a73e8;outline-offset:-2px;background:#e8f0fe;}' +
      '#ss-hwy-c411-panel .ss-set-row.ss-set-drop-before,#ss-hwy-c411-panel .ss-set-row.ss-set-drop-after{outline:2px solid #1a73e8;outline-offset:-2px;background:#eef4ff;}' +
      '#ss-hwy-c411-panel .ss-set-row.ss-set-drop-before{box-shadow:inset 0 3px 0 0 #1a73e8;}' +
      '#ss-hwy-c411-panel .ss-set-row.ss-set-drop-after{box-shadow:inset 0 -3px 0 0 #1a73e8;}' +
      '#ss-hwy-c411-panel .ss-set-grip{color:#9aa0a6;font-size:14px;letter-spacing:-1px;user-select:none;cursor:grab;}' +
      '#ss-hwy-c411-panel .ss-set-check{width:16px;height:16px;flex:none;border:2px solid #5f6368;border-radius:4px;background:#fff;color:#fff;text-align:center;font:700 11px/12px sans-serif;box-sizing:border-box;}' +
      '#ss-hwy-c411-panel .ss-set-check[aria-checked="true"]{background:#1a73e8;border-color:#1a73e8;}' +
      '#ss-hwy-c411-panel .ss-set-lab{flex:1;cursor:pointer;color:#202124;font-size:13px;}' +
      '#ss-hwy-c411-panel .ss-set-row.ss-has-extra{flex-wrap:wrap;align-items:flex-start;}' +
      '#ss-hwy-c411-panel .ss-set-extra{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;padding:1px 0 2px 38px;font-size:12px;color:#5f6368;cursor:default;}' +
      '#ss-hwy-c411-panel .ss-set-nlab{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;cursor:default;}' +
      '#ss-hwy-c411-panel .ss-set-num{width:58px;padding:3px 6px;border:1px solid #dadce0;border-radius:6px;font:12px/1.2 inherit;background:#fff;color:#202124;}' +
      '#ss-hwy-c411-panel .ss-set-depth{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 2px 2px;font-size:12px;font-weight:700;color:#202124;}' +
      '#ss-hwy-c411-panel .ss-set-range{width:100%;margin:4px 0 2px;accent-color:#1a73e8;}' +
      '#ss-hwy-c411-shade{position:fixed;inset:0;z-index:2147483646;background:rgba(15,23,42,.18);display:none;}' +
      '#ss-hwy-c411-shade.ss-open{display:block;}'
  );

  function digits(s) {
    return String(s || '').replace(/\D/g, '');
  }
  function normMc(s) {
    var d = digits(s);
    if (!d) return '';
    return String(Number(d));
  }
  function cleanCarrierName(v) {
    var s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
    if (!s) return '';
    if (/^(n\/?a|none|null|undefined|-|unknown)$/i.test(s)) return '';
    if (/^mc\s*#?\s*\d+$/i.test(s)) return '';
    return s;
  }
  function nameFromCarrierObj(obj) {
    if (!obj || typeof obj !== 'object') return '';
    var keys = [
      'legal_name',
      'legalName',
      'dba_name',
      'dbaName',
      'dba',
      'name',
      'company_name',
      'companyName',
      'carrier_name',
      'carrierName'
    ];
    var i;
    for (i = 0; i < keys.length; i++) {
      var hit = cleanCarrierName(obj[keys[i]]);
      if (hit) return hit;
    }
    var nested = [obj.carrier, obj.company, obj.carrier_detail, obj.carrierDetail, obj.data];
    for (i = 0; i < nested.length; i++) {
      var n = nameFromCarrierObj(nested[i]);
      if (n) return n;
    }
    return '';
  }
  function pickC411Name(html, plain) {
    var text = String(plain || '');
    var labeled = text.match(/(?:Legal Name|Company Name|Carrier Name|DBA(?:\s+Name)?)\s*[:\-]\s*(.+?)(?=\s+(?:USDOT|US DOT|MC\b|DOT\b|DBA|Safety|Operating|Sign out|My carriers)|$)/i);
    if (labeled && cleanCarrierName(labeled[1])) return cleanCarrierName(labeled[1]);
    var title = String(html || '').match(/<title[^>]*>([^<]+)/i);
    if (title) {
      var t = cleanCarrierName(String(title[1]).replace(/\s*[\|\-].*$/, '').replace(/carrier\s*411/ig, ''));
      if (t && !/sign in|log in|login|my carriers/i.test(t)) return t;
    }
    return '';
  }
  function carrierDisplayName(mc, st) {
    var hwy = st && st.hwy ? cleanCarrierName(st.hwy.name) : '';
    if (hwy) return hwy;
    var fg = st && st.fg ? cleanCarrierName(st.fg.name) : '';
    if (fg) return fg;
    try {
      var cached = typeof getC411Cached === 'function' ? getC411Cached(mc) : null;
      var cn = cached ? cleanCarrierName(cached.name) : '';
      if (cn) return cn;
    } catch (eN) {}
    return '';
  }
  /*C411_PURE_START*/
  function c411ClaimLive(claim, now) {
    if (!claim || typeof claim.t !== 'number' || typeof now !== 'number') return false;
    var gap = now - claim.t;
    if (gap < 0) return false;
    return gap < 20000;
  }
  function c411OwnsClaim(claim, ownerId) {
    return !!(claim && ownerId && claim.owner === ownerId);
  }
  function c411ShouldClearClaim(claim, ownerId) {
    return c411OwnsClaim(claim, ownerId);
  }
  function c411ShouldWaitForClaim(claim, now, ownerId) {
    return c411ClaimLive(claim, now) && !c411OwnsClaim(claim, ownerId);
  }
  function c411ResultCoversClaim(hit, since) {
    if (!hit || hit.login || hit.error || hit.ok !== true) return false;
    if (!since) return true;
    return (hit.ts || 0) >= since;
  }
  function c411SameLocalDay(ts, now) {
    if (!ts || !now) return false;
    var a = new Date(ts);
    var b = new Date(now);
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
  function c411PrevGood(prev, now) {
    if (!prev || prev.ok !== true || prev.login || prev.error || !prev.ts) return false;
    return c411SameLocalDay(prev.ts, now || Date.now());
  }
  function c411IsRealPage(data) {
    return !!(data && data.ok === true && !data.login && !data.error && !data.challenge);
  }
  function c411ShouldStore(prev, incoming, requestStartedAt, now) {
    if (!incoming || typeof incoming !== 'object') return false;
    var good = c411PrevGood(prev, now);
    if (!c411IsRealPage(incoming)) {
      if (good) return false;
      return !!(incoming.login || incoming.error);
    }
    if (good && requestStartedAt && prev.ts > requestStartedAt) return false;
    return true;
  }
  function c411UiChoice(savedUi) {
    return 'bar';
  }
  function c411OtherWindowDelay(rand) {
    var r = typeof rand === 'number' ? rand : 0;
    if (r < 0) r = 0;
    if (r > 1) r = 1;
    var jitter = Math.floor(r * 101);
    if (jitter > 100) jitter = 100;
    return 250 + jitter;
  }
  function foldC411CacheKeys(all) {
    var out = {};
    var changed = false;
    if (!all || typeof all !== 'object') return { all: {}, changed: true };
    Object.keys(all).forEach(function (k) {
      var nk = normMc(k);
      if (!nk) {
        changed = true;
        return;
      }
      if (nk !== String(k)) changed = true;
      var prev = out[nk];
      if (!prev || (all[k] && (all[k].ts || 0) >= ((prev && prev.ts) || 0))) {
        if (prev) changed = true;
        out[nk] = all[k];
      } else {
        changed = true;
      }
    });
    return { all: out, changed: changed };
  }
  /*C411_PURE_END*/
  // Ignore list: "Your company's MC" first, then extra MCs hidden with the bar's Hide button or
  // typed in settings, comma / space separated in the old ss_org_mc key (an old single value is
  // simply a one-item list, so nothing to migrate).
  var ignoreListMem = null;
  var ignoreListRaw = null;
  var orgListMem = null;
  function parseMcList(raw) {
    var parts = String(raw || '').split(/[^0-9]+/);
    var out = [];
    var i;
    for (i = 0; i < parts.length; i++) {
      if (!parts[i] || parts[i].length > 9) continue;
      var n = normMc(parts[i]);
      if (!n || n === '0' || out.indexOf(n) >= 0) continue;
      out.push(n);
    }
    return out;
  }
  // The ignore list is the "Your company MC" setting: company MC first, then any MCs you added.
  function loadIgnoreList() {
    if (ignoreListMem) return ignoreListMem;
    var raw = '';
    try {
      raw = String(GM_getValue(ORG_MC_KEY, '') || '');
    } catch (e) {}
    ignoreListRaw = raw;
    orgListMem = parseMcList(raw);
    ignoreListMem = orgListMem;
    return ignoreListMem;
  }
  function loadOrgTyped() {
    return loadIgnoreList().slice();
  }
  function saveOrgTyped(list) {
    var clean = parseMcList((list || []).join(','));
    try {
      GM_setValue(ORG_MC_KEY, clean.join(', '));
    } catch (e) {}
    ignoreListMem = null;
    return clean;
  }
  function removeIgnoreMc(mc) {
    var n = normMc(mc);
    var org = loadOrgTyped();
    var wasFirst = org.length && org[0] === n;
    if (org.indexOf(n) >= 0) {
      saveOrgTyped(
        org.filter(function (x) {
          return x !== n;
        })
      );
    }
    if (wasFirst) setOrgMcNeeded(true);
  }
  function loadOrgMc() {
    loadIgnoreList();
    return orgListMem.length ? orgListMem[0] : '';
  }
  var orgMcNeedMem = null;
  function orgMcNeeded() {
    if (orgMcNeedMem === true) return true;
    if (orgMcNeedMem === false && loadOrgMc()) return false;
    try {
      if (String(GM_getValue(ORG_MC_NEED_KEY, '') || '') === '1') {
        orgMcNeedMem = true;
        return true;
      }
    } catch (e) {}
    orgMcNeedMem = !loadOrgMc();
    return orgMcNeedMem;
  }
  function setOrgMcNeeded(on) {
    try {
      // Called on every scan while no company MC is saved; write only on a change.
      var v = on ? '1' : '0';
      orgMcNeedMem = !!on;
      if (String(GM_getValue(ORG_MC_NEED_KEY, '') || '') === v) return;
      GM_setValue(ORG_MC_NEED_KEY, v);
    } catch (e2) {}
  }
  function dropOrgMcWraps(n) {
    if (!n || !document.querySelectorAll) return;
    var host = openThreadRoot() || document;
    var list = host.querySelectorAll('.hwy-mc-wrap[data-hwy-mc="' + n + '"]');
    var i;
    for (i = 0; i < list.length; i++) {
      try {
        stripChips(list[i]);
      } catch (eStrip) {}
      try {
        unwrapToText(list[i]);
      } catch (eUn) {}
    }
    try {
      schedulePaintBar();
    } catch (eBar) {}
  }
  // Saves "Your company's MC" (first in the ignore list) and keeps the extra hidden MCs after it.
  function saveOrgMc(mc) {
    var n = normMc(mc);
    if (!n) return '';
    // The prompt saves one number: it becomes the company MC (first); extra hidden MCs stay.
    var typed = loadOrgTyped();
    var rest = typed.slice(1).filter(function (x) {
      return x !== n;
    });
    saveOrgTyped([n].concat(rest));
    setOrgMcNeeded(false);
    dropOrgMcWraps(n);
    return n;
  }
  function renderIgnoreList(host) {
    if (!host) return;
    while (host.firstChild) host.removeChild(host.firstChild);
    var rows = [];
    var list = loadIgnoreList();
    var orgT = loadOrgTyped();
    var i;
    for (i = 0; i < list.length; i++) rows.push({ mc: list[i], why: orgT.length && list[i] === orgT[0] ? 'Your company MC' : 'Added by you', removable: true });
    host.appendChild(el('div', 'ss-ign-title', 'Ignored everywhere (no bar, no badge):'));
    if (!rows.length) {
      host.appendChild(el('div', 'ss-ign-empty', 'None yet.'));
      return;
    }
    rows.forEach(function (r) {
      var row = el('div', 'ss-ign-row');
      row.setAttribute('data-ss-ign', r.mc);
      row.appendChild(el('span', 'ss-ign-mc', (r.dot ? 'DOT ' : 'MC ') + r.mc));
      row.appendChild(el('span', 'ss-ign-why', r.why));
      if (r.removable) {
        var x = el('button', 'ss-ign-x', 'Remove');
        x.type = 'button';
        x.title = 'Stop ignoring MC ' + r.mc;
        x.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          var inp = panelEl && panelEl.querySelector('.ss-org-mc');
          removeIgnoreMc(r.mc);
          rescanAfterIgnoreChange();
          if (inp) inp.value = loadOrgTyped().join(', ');
          renderIgnoreList(host);
        });
        row.appendChild(x);
      }
      host.appendChild(row);
    });
  }
  function refreshIgnoreListUi() {
    var host = document.getElementById('ss-ign-list');
    if (host) renderIgnoreList(host);
  }
  // Re-scan everything after the ignore list changed (added or removed).
  function rescanAfterIgnoreChange() {
    try {
      document.querySelectorAll('[data-ss-scanned]').forEach(function (n) {
        n.removeAttribute('data-ss-scanned');
      });
    } catch (eS) {}
    try {
      kickScan();
    } catch (eK) {}
    try {
      schedulePaintBar();
    } catch (eB) {}
  }
  var sessionHwy = null;
  var sessionC411 = null;
  var c411LoginRefreshPending = false;
  function noticeReasons() {
    if (isPaused()) return ['Carrier Vetting is paused'];
    var out = [];
    if (orgMcNeeded()) out.push('Enter your company MC');
    if (sessionHwy === false && srcOn('hwy')) out.push('Sign in to Highway.com');
    if (sessionC411 === false && srcOn('c411')) out.push('Sign in to Carrier411');
    return out;
  }
  function persistSessionFlag(key, ok) {
    var v = ok ? '1' : '0';
    try {
      if (String(GM_getValue(key, '')) === v) return;
      GM_setValue(key, v);
    } catch (e) {}
  }

  function setSessionHwy(ok, fromStore) {
    var next = ok ? true : false;
    if (!fromStore) persistSessionFlag(SESSION_HWY_KEY, next);
    if (sessionHwy === next) {
      syncMcBadge();
      return;
    }
    var was = sessionHwy;
    sessionHwy = next;
    syncMcBadge();
    paintLoginNotes(was === false && next ? 'hwy' : '');
    if (was === false && next) refreshOpenHwyAfterLogin();
  }
  function setSessionC411(ok, fromStore) {
    var next = ok ? true : false;
    if (!fromStore) persistSessionFlag(SESSION_C411_KEY, next);
    if (sessionC411 === next) {
      syncMcBadge();
      return;
    }
    var was = sessionC411;
    sessionC411 = next;
    if (next) dropC411LoginCache();
    syncMcBadge();
    paintLoginNotes(was === false && next ? 'c411' : '');
    if (next) refreshOpenC411AfterLogin();
    else showC411LoggedOut();
  }
  function showC411LoggedOut() {
    if (sessionC411 !== false) return;
    if (!/mail\.google|inbox\.google/i.test(location.hostname)) return;
    var host = openThreadRoot() || document;
    var nodes = host.querySelectorAll('.hwy-mc-wrap[data-hwy-mc], .ss-intel-card[data-ss-mc]');
    var seen = {};
    var i;
    for (i = 0; i < nodes.length; i++) {
      var mc = nodes[i].getAttribute('data-hwy-mc') || nodes[i].getAttribute('data-ss-mc');
      if (!mc || seen[mc]) continue;
      seen[mc] = true;
      var st = mcStore[mc];
      if (!st) continue;
      if (st.fg && !st.fg.login && !st.fg.error) continue;
      st.fg = { ok: false, hasFg: false, login: true };
      try {
        notifyMc(mc);
      } catch (e) {}
    }
  }
  function refreshOpenC411AfterLogin() {
    if (isPaused()) return;
    if (!/mail\.google|inbox\.google/i.test(location.hostname)) return;
    if (document.hidden) {
      c411LoginRefreshPending = true;
      return;
    }
    c411LoginRefreshPending = false;
    var host = openThreadRoot();
    if (!host) return;
    var seen = {};
    var nodes = host.querySelectorAll('.hwy-mc-wrap[data-hwy-mc], .ss-intel-card[data-ss-mc]');
    var i;
    for (i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (!isShown(node)) continue;
      var mc = node.getAttribute('data-hwy-mc') || node.getAttribute('data-ss-mc');
      if (!mc || seen[mc]) continue;
      seen[mc] = true;
      var st = mcStore[mc];
      var fg = st && st.fg;
      if (fg && !fg.login && !fg.error) continue;
      var hit = getC411Cached(mc);
      if (hit && !hit.login && !hit.error) {
        applyC411ToMc(mc, hit);
        continue;
      }
      if (c411Inflight[mc]) continue;
      if (st) {
        st._gotFg = false;
        st.fg = null;
      }
      ensureMc(mc);
    }
  }
  var hwyLoginRefreshPending = false;
  function refreshOpenHwyAfterLogin() {
    if (isPaused()) return;
    if (!/mail\.google/i.test(location.hostname)) return;
    if (document.hidden) {
      hwyLoginRefreshPending = true;
      return;
    }
    hwyLoginRefreshPending = false;
    Object.keys(mcStore).forEach(function (mc) {
      var st = mcStore[mc];
      if (st && st.hwy && st.hwy.login && !inflight[mc]) relookupHwy(mc);
    });
  }
  function httpAuthFail(err) {
    var msg = String((err && err.message) || err || '');
    return msg === 'HTTP 401' || msg === 'HTTP 403';
  }
  function c411HtmlLoggedOut(html) {
    var parsed = parseC411HtmlToFg(html);
    return !!(parsed && parsed.login);
  }
  function c411HtmlLooksLoggedIn(html) {
    if (isC411Challenge(html) || c411HtmlLoggedOut(html)) return false;
    var t = String(html || '');
    return /USDOT\s+\d+/i.test(t) || /sign out|log out|my carriers/i.test(t);
  }
  var loginOpened = {};
  function makeLoginPill(url, kind) {
    var p = el('span', 'hwy-mc-pill hwy-mc-wait', loginOpened[kind] ? 'Waiting\u2026' : 'Log In');
    p.title = 'Opens the sign-in page. This note clears by itself once you are signed in.';
    p.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      loginOpened[kind] = true;
      p.textContent = 'Waiting\u2026';
      window.open(url, '_blank', 'noopener');
    });
    return p;
  }
  function makeLoginNote(kind, done) {
    var hwy = kind === 'hwy';
    var site = hwy ? 'Highway.com' : 'Carrier411';
    var row = el('div', 'ss-login-note' + (done ? ' ss-login-done' : ''));
    row.setAttribute('data-ss-login', kind);
    row.appendChild(logoImg(hwy ? HWY_LOGO : C411_LOGO, hwy ? 'Highway' : 'Carrier411'));
    row.appendChild(el('span', 'ss-login-lab', done ? 'Signed in to ' + site + ' \u2713' : 'Sign in to ' + site + ' for results.'));
    if (!done) row.appendChild(makeLoginPill(hwy ? HWY_LOGIN_URL : C411_LOGIN_URL, kind));
    return row;
  }
  var loginDone = {};
  function paintLoginNotes(justSignedIn) {
    if (justSignedIn) {
      delete loginOpened[justSignedIn];
      loginDone[justSignedIn] = Date.now();
      setTimeout(function () {
        delete loginDone[justSignedIn];
        paintLoginNotes();
      }, 3000);
    }
    if (!panelEl) return;
    var search = panelEl.querySelector('.ss-set-search');
    var host = panelEl.querySelector('.ss-login-notes');
    var showHwy = srcOn('hwy') && (sessionHwy === false || !!loginDone.hwy);
    var showC411 = srcOn('c411') && (sessionC411 === false || !!loginDone.c411);
    if (!showHwy && !showC411) {
      if (host && host.parentNode) host.parentNode.removeChild(host);
      return;
    }
    if (!host) {
      host = el('div', 'ss-login-notes');
      if (search && search.parentNode) search.parentNode.insertBefore(host, search);
      else panelEl.insertBefore(host, panelEl.firstChild);
    }
    while (host.firstChild) host.removeChild(host.firstChild);
    if (showHwy) host.appendChild(makeLoginNote('hwy', sessionHwy !== false));
    if (showC411) host.appendChild(makeLoginNote('c411', sessionC411 !== false));
  }
  function probeHwySession() {
    gmGet(searchUrlExact('1'), null)
      .then(function () {
        setSessionHwy(true);
      })
      .catch(function (err) {
        if (err && err.code === 'login' && err.sure) setSessionHwy(false);
      });
  }
  var c411ProbeInFlight = false;
  function probeC411Session(tries) {
    tries = tries || 0;
    if (c411ProbeInFlight) return;
    // Carrier411 answered with Cloudflare / 429 a moment ago (any tab): don't ask again until the
    // shared back-off ends. The retry after the back-off re-checks the open thread by itself.
    if (c411BackedOff()) return;
    // Cloudflare randomly challenges this request. Without a retry the sign-in state stays unknown
    // and no Carrier411 notice shows, even when signed out.
    function retry() {
      if (tries < 2 && !c411BackedOff()) setTimeout(probeC411Session, 4000 * (tries + 1), tries + 1);
    }
    c411ProbeInFlight = true;
    gmGetHtml(C411_HOME_URL)
      .then(function (html) {
        c411ProbeInFlight = false;
        if (isC411Challenge(html)) {
          noteC411Blocked();
          noteC411Cool();
          return;
        }
        if (c411HtmlLoggedOut(html)) return setSessionC411(false);
        if (c411HtmlLooksLoggedIn(html)) {
          setSessionC411(true);
          clearC411Backoff();
          c411CoolLifted();
        }
      })
      .catch(function (err) {
        c411ProbeInFlight = false;
        var msg = String((err && err.message) || err || '');
        if (msg === 'HTTP 403' || msg === '429') {
          noteC411Blocked();
          noteC411Cool();
          return;
        }
        retry();
      });
  }
  // Shared cool-down for Carrier411 detail lookups after a Cloudflare / 429 answer (any tab).
  // While it is on, every tab skips detail lookups; when it ends, one sign-in probe asks
  // Carrier411 first, and only a real answer lets the open thread's lookups run again.
  var C411_COOL_KEY = 'ss_c411_cool';
  var c411CoolUntilMem = null;
  function c411Cooling() {
    if (c411CoolUntilMem != null) return Date.now() < c411CoolUntilMem;
    try {
      c411CoolUntilMem = Number(GM_getValue(C411_COOL_KEY, 0)) || 0;
      return Date.now() < c411CoolUntilMem;
    } catch (e) {
      return false;
    }
  }
  function noteC411Cool() {
    var o = c411BackoffState();
    var wait = o && o.until ? Math.max(0, o.until - Date.now()) : 30000;
    try {
      c411CoolUntilMem = Date.now() + wait + 90 * 1000;
      GM_setValue(C411_COOL_KEY, c411CoolUntilMem);
    } catch (e) {}
  }
  function clearC411Cool() {
    try {
      c411CoolUntilMem = 0;
      if (Number(GM_getValue(C411_COOL_KEY, 0)) > 0) GM_setValue(C411_COOL_KEY, 0);
    } catch (e) {}
  }
  // Every tab probes on load, focus and when shown. The result is shared through
  // SESSION_*_KEY, so one probe per minute across all tabs is enough.
  // While a site is signed out, recheck often so the notice clears soon after sign-in: every 5 s
  // when coming back to Gmail or after clicking Log In, otherwise every 30 s.
  var PROBE_AT_KEY = 'ss_probe_at';
  var PROBE_EVERY_MS = 60 * 1000;
  var PROBE_SIGNED_OUT_MS = 30 * 1000;
  var PROBE_FAST_MS = 5 * 1000;
  function probeSessions(fast) {
    var now = Date.now();
    var last = 0;
    var out = (sessionHwy === false && srcOn('hwy')) || (sessionC411 === false && srcOn('c411'));
    var gap = !out ? PROBE_EVERY_MS : fast || loginOpened.hwy || loginOpened.c411 ? PROBE_FAST_MS : PROBE_SIGNED_OUT_MS;
    try {
      last = Number(GM_getValue(PROBE_AT_KEY, 0)) || 0;
    } catch (e) {}
    if (last && now >= last && now - last < gap) return;
    try {
      GM_setValue(PROBE_AT_KEY, now);
    } catch (e2) {}
    if (srcOn('hwy')) probeHwySession();
    if (srcOn('c411')) probeC411Session();
  }
  function syncMcBadge() {
    var btn = document.getElementById('ss-hwy-c411-set-btn');
    if (!btn) return;
    var why = noticeReasons();
    var n = why.length;
    var b = document.getElementById('ss-hwy-c411-mc-badge');
    if (!n) {
      if (b && b.parentNode) b.parentNode.removeChild(b);
      btn.classList.remove('ss-btn-paused');
      return;
    }
    if (!b) {
      b = document.createElement('span');
      b.id = 'ss-hwy-c411-mc-badge';
      b.className = 'ss-mc-badge';
      b.setAttribute('aria-label', 'Open Settings');
      btn.appendChild(b);
    }
    var paused = isPaused();
    var label = paused ? 'II' : String(n);
    if (b.textContent !== label) b.textContent = label;
    b.classList.toggle('ss-badge-paused', paused);
    btn.classList.toggle('ss-btn-paused', paused);
  }
  function shouldIgnore(mc) {
    var n = normMc(mc);
    if (!n) return false;
    var own = loadIgnoreList();
    if (own.indexOf(n) >= 0) return true;
    var memo = typeof memoTask === 'function' ? memoTask() : null;
    if (memo) {
      if (!memo.ign) memo.ign = new Map();
      if (memo.ign.has(n)) return memo.ign.get(n);
    }
    var hit = false;
    for (var i = 0; i < own.length; i++) {
      if (own[i].length <= n.length || own[i].indexOf(n) !== 0) continue;
      var host = typeof openThreadRoot === 'function' ? openThreadRoot() : null;
      var sn = (host || document).querySelectorAll('.iA.g6, .y2');
      for (var k = 0; k < sn.length; k++) {
        var t = String(sn[k].textContent || '').replace(/[\s\u2026.]+$/, '');
        if (t.slice(-n.length) === n && !/\d$/.test(t.slice(0, -n.length))) {
          hit = true;
          break;
        }
      }
      break;
    }
    if (memo && memo.ign) memo.ign.set(n, hit);
    return hit;
  }
  function copyMcText(mc) {
    var n = normMc(mc);
    return n ? 'MC ' + n : '';
  }
  function formatUsdAmount(n) {
    var v = Math.round(Number(n));
    if (!isFinite(v) || v < 0) return '';
    return '$' + v.toLocaleString('en-US');
  }
  function copyMcRateText(mc, amount) {
    var mcTxt = copyMcText(mc);
    var money = formatUsdAmount(amount);
    if (!mcTxt) return money;
    if (!money) return mcTxt;
    return mcTxt + ' ' + money;
  }
  function clipText(text) {
    try {
      if (typeof GM_setClipboard === 'function') GM_setClipboard(text, 'text');
      else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text);
    } catch (e) {}
  }
  function padMcLine(mc) {
    var d = digits(mc);
    if (!d) return '';
    if (d.length < 6) d = ('000000' + d).slice(-6);
    return 'MC ' + d;
  }
  function padDotLine(dot) {
    var d = digits(dot);
    return d ? 'DOT ' + d : '';
  }
  function carrierClipboardText(name, mc, dot, mcList) {
    var n = String(name || '').replace(/\s+/g, ' ').trim();
    var mcLine = padMcLine(mc);
    var lines = [n || mcLine || 'MC'];
    var mcs = [normMc(mc)].concat(mcList || []);
    var seen = {};
    mcs.forEach(function (one) {
      one = normMc(one);
      if (!one || seen[one]) return;
      seen[one] = true;
      lines.push(padMcLine(one));
    });
    var dotLine = padDotLine(dot);
    if (dotLine) lines.push(dotLine);
    return lines.join('\n');
  }
  function formatSafety(n) {
    if (n == null || n === '' || isNaN(Number(n))) return '?';
    var num = Number(n);
    if (num === 0) return '0';
    var s = String(num);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s;
  }
  function unitsPillText(n) {
    if (n == null || n === '') return '? units';
    var v = Number(n);
    if (isNaN(v)) return String(n) + ' units';
    return v === 1 ? '1 unit' : v + ' units';
  }
  function safetyPillText(n) {
    if (n == null || n === '') return 'Safety ?';
    return 'Safety ' + formatSafety(n);
  }
  function compactFgDate(s) {
    if (!s) return '';
    var str = String(s).replace(/\s+/g, ' ').trim();
    var months = {
      jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
      jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12
    };
    var m = str.match(/^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{2,4})$/);
    if (m) {
      var mo = months[m[1].slice(0, 3).toLowerCase()];
      if (mo) return mo + '/' + Number(m[2]) + '/' + String(m[3]).slice(-2);
    }
    m = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return Number(m[2]) + '/' + Number(m[3]) + '/' + String(m[1]).slice(-2);
    m = str.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
    if (m) return Number(m[1]) + '/' + Number(m[2]) + '/' + String(m[3]).slice(-2);
    return str;
  }
  function compactAssessment(label) {
    var l = String(label || '').toLowerCase();
    if (l.indexOf('partial') >= 0) return 'Partial';
    if (l === 'pass') return 'Pass';
    if (l.indexOf('incomplete') >= 0) return 'Inc';
    if (l.indexOf('no mc') >= 0) return 'None';
    if (l.indexOf('sign') >= 0) return 'Sign in';
    if (l.indexOf('lookup') >= 0) return 'Error';
    if (l.indexOf('fail') >= 0) return 'Fail';
    return label || ' - ';
  }
  function isHwyFailLabel(label) {
    var a = String(label || '').toLowerCase();
    return a.indexOf('fail') >= 0 && a.indexOf('lookup') < 0;
  }
  function numOr(v, fb) {
    var n = Number(v);
    if (v === '' || v == null || isNaN(n)) return fb;
    return n;
  }
  function defaultThresh() {
    return { unitsMin: 10, cargoMinK: 100, safetyGreen: 0, safetyYellow: 3, safetyRed: 3, authAgeYears: 1 };
  }
  function mergeThresh(got) {
    var d = defaultThresh();
    if (!got || typeof got !== 'object') return d;
    return {
      unitsMin: numOr(got.unitsMin, d.unitsMin),
      cargoMinK: numOr(got.cargoMinK, d.cargoMinK),
      safetyGreen: numOr(got.safetyGreen, d.safetyGreen),
      safetyYellow: numOr(got.safetyYellow, d.safetyYellow),
      safetyRed: numOr(got.safetyRed, d.safetyRed),
      authAgeYears: numOr(got.authAgeYears, d.authAgeYears)
    };
  }
  function loadThresh() {
    var s = loadSettings();
    return mergeThresh(s && s.thresh);
  }
  function defaultSettings() {
    return {
      paused: false,
      ui: 'bar',
      display: 'summary',
      barSize: 2,
      barSizeEmail: 2,
      msgDepth: 10,
      layoutVer: 1,
      shareIcon: false,
      hwy: [
        { id: 'assessment', on: true },
        { id: 'units', on: true },
        { id: 'safety', on: true },
        { id: 'alerts', on: true },
        { id: 'cargo', on: false },
        { id: 'bipd', on: false },
        { id: 'gl', on: false },
        { id: 'connection', on: true },
        { id: 'dnu', on: true },
        { id: 'domain', on: true },
        { id: 'truckPlate', on: false },
        { id: 'trailerPlate', on: false },
        { id: 'truckVin', on: false }
      ],
      c411: [
        { id: 'fg', on: true },
        { id: 'loss', on: true },
        { id: 'rating', on: false },
        { id: 'related', on: false }
      ],
      thresh: defaultThresh(),
      src: { hwy: true, c411: true }
    };
  }
  function mergeSettings(saved) {
    var d = defaultSettings();
    if (!saved || typeof saved !== 'object') return d;
    function merge(def, got) {
      if (!Array.isArray(got)) return def.slice();
      var specBy = {};
      def.forEach(function (x) {
        specBy[x.id] = x;
      });
      var ordered = [];
      var seen = {};
      got.forEach(function (x) {
        if (!x || !specBy[x.id] || seen[x.id]) return;
        seen[x.id] = true;
        ordered.push({
          id: x.id,
          on: typeof x.on === 'boolean' ? x.on : specBy[x.id].on
        });
      });
      def.forEach(function (x) {
        if (seen[x.id]) return;
        ordered.push({ id: x.id, on: x.on });
      });
      return ordered;
    }
    var ui = c411UiChoice(saved.ui);
    return {
      paused: !!saved.paused,
      ui: ui,
      display: saved.display === 'email' ? 'email' : 'summary',
      barSize: [1, 2, 3].indexOf(Number(saved.barSize)) >= 0 ? Number(saved.barSize) : 2,
      barSizeEmail: [1, 2, 3].indexOf(Number(saved.barSizeEmail || saved.barSize)) >= 0 ? Number(saved.barSizeEmail || saved.barSize) : 2,
      msgDepth: clampMsgDepth(saved.msgDepth),
      layoutVer: 1,
      shareIcon: saved.shareIcon === true,
      equipMig: saved.equipMig === 1 ? 1 : 0,
      msgDepthMigrated10: saved.msgDepthMigrated10 === 1 ? 1 : 0,
      displayMigratedSummary: saved.displayMigratedSummary === 1 ? 1 : 0,
      displayMigratedSummary22: saved.displayMigratedSummary22 === 1 ? 1 : 0,
      hwy: merge(d.hwy, saved.hwy),
      c411: merge(d.c411, saved.c411),
      thresh: mergeThresh(saved.thresh),
      src: {
        hwy: !(saved.src && saved.src.hwy === false),
        c411: !(saved.src && saved.src.c411 === false)
      }
    };
  }
  // dot -> MC map from Highway results this tab already has (mcStore and the Highway cache).
  // No network. Rebuilt at most once per task.
  function knownDotOwners() {
    var memo = memoTask();
    if (memo.dots) return memo.dots;
    var map = {};
    function take(mc, hwy) {
      if (!hwy || !hwy.dot) return;
      var d = normMc(hwy.dot);
      if (d && d !== mc && !map[d]) map[d] = mc;
    }
    try {
      Object.keys(mcStore).forEach(function (mc) {
        take(mc, mcStore[mc] && mcStore[mc].hwy);
      });
      var all = readCache();
      Object.keys(all).forEach(function (mc) {
        take(mc, all[mc]);
      });
    } catch (e) {}
    memo.dots = map;
    return map;
  }
  // The MC whose Highway DOT is this number, when that MC is also in the same text.
  function dotTwinIn(mc, text) {
    var owner = knownDotOwners()[mc];
    if (!owner) return '';
    var rx = new RegExp('(^|[^0-9])0*' + owner + '(?![0-9])');
    return rx.test(String(text || '')) ? owner : '';
  }
  function dropDotTwins(mcs) {
    if (!mcs || mcs.length < 2) return mcs;
    var owners = knownDotOwners();
    return mcs.filter(function (mc) {
      var owner = owners[mc];
      return !(owner && mcs.indexOf(owner) >= 0);
    });
  }
  function findMcMatches(text) {
    var s = String(text || '');
    var out = [];
    function add(rx, grp) {
      rx.lastIndex = 0;
      var m;
      while ((m = rx.exec(s))) {
        var mc = normMc(ssDigitsOf(m[grp]));
        if (!mc || shouldIgnore(mc)) continue;
        var start = m.index;
        var end = m.index + m[0].length;
        var digitOff = m[0].search(/[0-9]/);
        var digitStart = start + (digitOff >= 0 ? digitOff : 0);
        var digitEnd = digitStart + String(m[grp]).length;
        if (isFalseMcNumber(s, digitStart, digitEnd, m[grp])) continue;
        var overlap = false;
        var i;
        for (i = 0; i < out.length; i++) {
          if (!(end <= out[i].start || start >= out[i].end)) {
            overlap = true;
            break;
          }
        }
        if (overlap) continue;
        out.push({ start: start, end: end, mc: mc, full: m[0] });
      }
    }
    add(MC_RE, 1);
    add(MC_AFTER_RE, 1);
    out.sort(function (a, b) {
      return a.start - b.start;
    });
    if (out.length > 1) {
      var owners = knownDotOwners();
      var mcsHere = out.map(function (h) {
        return h.mc;
      });
      out = out.filter(function (h) {
        var owner = owners[h.mc];
        return !(owner && mcsHere.indexOf(owner) >= 0);
      });
    }
    return out;
  }
  function c411RatingShort(v) {
    var s = String(v || '').toLowerCase();
    if (s.indexOf('unsat') >= 0) return 'UNSAT';
    if (s.indexOf('cond') >= 0) return 'COND';
    if (s.indexOf('sat') >= 0) return 'SAT';
    if (!s || s === 'none' || s.indexOf('not') >= 0) return 'NR';
    return null;
  }
  function moneyShort(n) {
    var v = Number(n);
    if (!isFinite(v) || v < 0) return null;
    if (v === 0) return '$0';
    if (v >= 1000000) {
      var m = v / 1000000;
      var ms = m % 1 === 0 ? String(m) : String(Math.round(m * 10) / 10);
      return '$' + ms.replace(/\.0$/, '') + 'm';
    }
    if (v >= 1000) {
      var k = Math.round(v / 1000);
      return '$' + k + 'k';
    }
    return '$' + Math.round(v);
  }
  function cargoInsShort(n) {
    var s = moneyShort(n);
    if (!s) return null;
    return s.replace(/^\$/, '').replace(/k$/i, 'K').replace(/m$/i, 'M');
  }
  function cargoPill(amount) {
    if (amount == null || amount === '') return null;
    var n = Number(amount);
    if (!isFinite(n) || n < 0) return null;
    if (n === 0) {
      return { text: 'Cargo none', cls: 'hwy-mc-fail', title: 'No cargo insurance on file' };
    }
    var s = cargoInsShort(n);
    if (s == null) return null;
    var minK = loadThresh().cargoMinK;
    var minAmt = Number(minK) * 1000;
    if (!isFinite(minAmt) || minAmt < 0) minAmt = 100000;
    var ok = n >= minAmt;
    var floor = cargoInsShort(minAmt) || minK + 'K';
    return {
      text: 'Cargo INS ' + s,
      cls: ok ? 'hwy-mc-pass' : 'hwy-mc-fail',
      title: ok
        ? 'Cargo insurance ' + s
        : 'Cargo INS ' + s + ' is below ' + floor
    };
  }
  function bipdPill(amount) {
    if (amount == null || amount === '') return null;
    var s = moneyShort(amount);
    if (s == null) return null;
    var n = Number(amount);
    return {
      text: 'Auto ' + s,
      cls: n >= 750000 ? 'hwy-mc-pass' : n > 0 ? 'hwy-mc-basic-mid' : 'hwy-mc-fail',
      title: 'Auto insurance ' + (n > 0 ? '$' + Number(n).toLocaleString() : 'none on file')
    };
  }
  function glPill(amount) {
    if (amount == null || amount === '') return null;
    var s = moneyShort(amount);
    if (s == null) return null;
    var n = Number(amount);
    return {
      text: 'Gen Liab Ins ' + s,
      cls: n > 0 ? 'hwy-mc-pass' : 'hwy-mc-fail',
      title: 'General liability ' + (n > 0 ? '$' + Number(n).toLocaleString() : 'none on file')
    };
  }
  function alertPill(info) {
    if (!info || info.count == null) return null;
    var n = Number(info.count);
    if (isNaN(n)) return null;
    if (n <= 0) return { text: 'ID OK', cls: 'hwy-mc-pass', title: 'No open Highway identity alerts' };
    var types = (info.types || []).join(' ').toLowerCase();
    if (/double/.test(types)) return { text: 'DB', cls: 'hwy-mc-fail', title: 'Highway identity alert: double brokering' };
    if (/hostage/.test(types)) return { text: 'HOSTAGE', cls: 'hwy-mc-fail', title: 'Highway identity alert: hostage load' };
    if (/theft/.test(types)) return { text: 'THEFT', cls: 'hwy-mc-fail', title: 'Highway identity alert: identity theft' };
    return { text: 'ID ' + n, cls: 'hwy-mc-fail', title: n + ' open Highway identity alert(s)' };
  }
  function ratingPill(v) {
    var short = c411RatingShort(v);
    if (!short) return null;
    var cls = short === 'SAT' ? 'hwy-mc-pass' : short === 'NR' ? 'hwy-mc-wait' : 'hwy-mc-fail';
    return { text: short, cls: cls, title: 'Carrier411 safety rating ' + String(v) };
  }
  function emailDomain(s) {
    var t = String(s || '').trim().toLowerCase();
    var at = t.lastIndexOf('@');
    return at < 0 ? '' : t.slice(at + 1).replace(/[>\])\s]+$/g, '').replace(/\.$/, '');
  }
  function uniqEmail(arr, v) {
    var s = String(v || '').trim().toLowerCase().replace(/^mailto:/i, '').split('?')[0];
    if (!s || s.indexOf('@') < 0 || /@highway\.com$/i.test(s)) return;
    if (arr.indexOf(s) < 0) arr.push(s);
  }
  function emailFromNode(n) {
    if (!n) return '';
    if (typeof n === 'string') return n;
    if (typeof n.email === 'string') return n.email;
    if (typeof n.value === 'string') return n.value;
    if (n.email_address) return emailFromNode(n.email_address);
    return n.domain || '';
  }
  // Highway phone: first 10-digit US number under a phone/telephone key (contact info first).
  function formatHwyPhone(v) {
    var d = String(v == null ? '' : v).replace(/\D/g, '');
    if (d.length === 11 && d.charAt(0) === '1') d = d.slice(1);
    if (d.length !== 10) return '';
    return '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
  }
  function pickHwyPhone(obj) {
    if (!obj || typeof obj !== 'object') return '';
    var seen = 0;
    function walk(o, depth) {
      if (!o || typeof o !== 'object' || depth > 4 || ++seen > 400) return '';
      var keys = Object.keys(o);
      var i;
      for (i = 0; i < keys.length; i++) {
        var k = keys[i];
        var v = o[k];
        if (/phone|telephone/i.test(k) && !/fax|ext|type|verified|country/i.test(k) && (typeof v === 'string' || typeof v === 'number')) {
          var f = formatHwyPhone(v);
          if (f) return f;
        }
      }
      for (i = 0; i < keys.length; i++) {
        var w = o[keys[i]];
        if (w && typeof w === 'object') {
          if (/fax/i.test(keys[i])) continue;
          var got = walk(w, depth + 1);
          if (got) return got;
        }
      }
      return '';
    }
    return walk(obj.contact_information, 0) || walk(obj, 0);
  }
  function collectHwyEmails(obj) {
    var out = [];
    if (!obj || typeof obj !== 'object') return out;
    var ci = obj.contact_information || {};
    if (ci.dispatch_contact) uniqEmail(out, emailFromNode(ci.dispatch_contact));
    [ci.email_addresses, obj.email_addresses, ci.contacts, obj.contacts, obj.company_domains].forEach(function (list) {
      if (!Array.isArray(list)) return;
      list.forEach(function (n) {
        var v = emailFromNode(n);
        uniqEmail(out, v.indexOf('@') >= 0 ? v : v ? 'holder@' + v : '');
      });
    });
    return out;
  }
  var PUBLIC_MAIL = {
    'gmail.com': 'Gmail',
    'googlemail.com': 'Gmail',
    'yahoo.com': 'Yahoo',
    'yahoo.co.uk': 'Yahoo',
    'ymail.com': 'Yahoo',
    'rocketmail.com': 'Yahoo',
    'aol.com': 'AOL',
    'aim.com': 'AOL',
    'hotmail.com': 'Hotmail',
    'outlook.com': 'Outlook',
    'live.com': 'Live',
    'msn.com': 'MSN',
    'icloud.com': 'iCloud',
    'me.com': 'iCloud',
    'mac.com': 'iCloud',
    'protonmail.com': 'Proton',
    'proton.me': 'Proton',
    'gmx.com': 'GMX',
    'gmx.net': 'GMX',
    'mail.com': 'Mail.com',
    'zoho.com': 'Zoho',
    'yandex.com': 'Yandex',
    'yandex.ru': 'Yandex',
    'comcast.net': 'Comcast',
    'att.net': 'AT&T',
    'sbcglobal.net': 'SBC',
    'verizon.net': 'Verizon',
    'bellsouth.net': 'BellSouth',
    'cox.net': 'Cox',
    'charter.net': 'Charter'
  };
  function normEmail(s) {
    var t = String(s || '')
      .trim()
      .toLowerCase()
      .replace(/^mailto:/i, '')
      .split('?')[0];
    var m = t.match(/[a-z0-9._%+\-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    return m ? m[0].toLowerCase() : '';
  }
  function publicMailBrand(domain) {
    var d = String(domain || '').toLowerCase();
    if (PUBLIC_MAIL[d]) return PUBLIC_MAIL[d];
    var parts = d.split('.');
    if (parts.length > 2) {
      var root2 = parts.slice(-2).join('.');
      if (PUBLIC_MAIL[root2]) return PUBLIC_MAIL[root2];
    }
    return '';
  }
  var myAddrMem = null;
  var myAddrMissAt = 0;
  function myGmailAddr() {
    if (myAddrMem) return myAddrMem;
    if (myAddrMissAt && Date.now() - myAddrMissAt < 10000 && !/@/.test(String(document.title || ''))) return '';
    var titleHit = String(document.title || '').match(/[a-z0-9._%+\-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
    if (titleHit) {
      myAddrMem = titleHit[0].toLowerCase();
      return myAddrMem;
    }
    var sels = [
      'a[aria-label*="Google Account"]',
      'a[href*="SignOutOptions"]',
      'a[aria-label*="@"]',
      'img[aria-label*="@"]',
      '[data-identifier]'
    ];
    var i;
    var j;
    for (i = 0; i < sels.length; i++) {
      var nodes = document.querySelectorAll(sels[i]);
      for (j = 0; j < nodes.length; j++) {
        var blob =
          (nodes[j].getAttribute('aria-label') || '') +
          ' ' +
          (nodes[j].getAttribute('data-identifier') || '') +
          ' ' +
          (nodes[j].getAttribute('href') || '');
        var m = blob.match(/[a-z0-9._%+\-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
        if (m) {
          myAddrMem = m[0].toLowerCase();
          return myAddrMem;
        }
      }
    }
    myAddrMissAt = Date.now();
    return '';
  }
  function isSelfOrCoworkerAddr(addr) {
    var e = normEmail(addr);
    if (!e) return false;
    var mine = myGmailAddr();
    if (mine && e === normEmail(mine)) return true;
    var myDom = emailDomain(mine);
    var d = emailDomain(e);
    if (!myDom || !d) return false;
    if (publicMailBrand(d) || publicMailBrand(myDom)) return false;
    return d === myDom;
  }
  function hwyEmailList(hwyEmails) {
    var list = [];
    var i;
    var raw = hwyEmails || [];
    for (i = 0; i < raw.length; i++) {
      var e = normEmail(raw[i]);
      if (e && list.indexOf(e) < 0) list.push(e);
    }
    return list;
  }
  function hwyUniqueDomains(emails) {
    var d = [];
    var list = hwyEmailList(emails);
    var i;
    for (i = 0; i < list.length; i++) {
      var x = emailDomain(list[i]);
      if (x && !publicMailBrand(x) && d.indexOf(x) < 0) d.push(x);
    }
    return d;
  }
  function hwyHasPublicBrand(hwyEmails, brand) {
    if (!brand) return false;
    var list = hwyEmailList(hwyEmails);
    var i;
    for (i = 0; i < list.length; i++) {
      if (publicMailBrand(emailDomain(list[i])) === brand) return true;
    }
    return false;
  }
  function emailLocalPart(s) {
    var e = normEmail(s);
    var at = e.lastIndexOf('@');
    return at < 0 ? '' : e.slice(0, at);
  }
  function emailsExact(a, b) {
    var x = normEmail(a);
    var y = normEmail(b);
    if (!x || !y) return false;
    if (x === y) return true;
    var dx = emailDomain(x);
    var dy = emailDomain(y);
    if (
      (dx === 'gmail.com' || dx === 'googlemail.com') &&
      (dy === 'gmail.com' || dy === 'googlemail.com')
    ) {
      return emailLocalPart(x) === emailLocalPart(y);
    }
    return false;
  }
  function hwyHasExactEmail(from, hwyEmails) {
    var list = hwyEmailList(hwyEmails);
    var i;
    for (i = 0; i < list.length; i++) {
      if (emailsExact(from, list[i])) return true;
    }
    return false;
  }
  function domainMatch(gmailAddr, hwyEmails) {
    var g = emailDomain(gmailAddr);
    if (!g || publicMailBrand(g)) return false;
    var ds = hwyUniqueDomains(hwyEmails);
    return ds.indexOf(g) >= 0;
  }

  function hwyPrimaryEmail(list) {
    var i;
    for (i = 0; i < list.length; i++) {
      if (emailLocalPart(list[i]) === 'dispatch') return list[i];
    }
    return list.length ? list[0] : '';
  }
  function domainTipText(from, matched, hwyEmails) {
    var list = hwyEmailList(hwyEmails);
    var kind = matched;
    if (matched === true) kind = 'exact';
    if (matched === false) kind = 'nomatch';
    var status = 'Domain doesn\'t match Highway email';
    if (!from || kind === 'none') status = '';
    else if (kind === 'team') status = 'Team email';
    else if (kind === 'exact') status = 'Exact match on Highway';
    else if (kind === 'domain') status = 'Domain matches Highway';
    else if (kind === 'unmatched') status = 'Not the Highway address';
    else if (kind === 'bad') status = 'Not on Highway';
    var primary = hwyPrimaryEmail(list);
    var plain = [];
    var lines = [];
    if (!from || kind === 'none') {
      plain.push('No carrier email in this message');
      lines.push({ text: 'No carrier email in this message' });
    } else {
      plain.push(from);
      lines.push({ text: from });
      if (status) {
        plain.push(status);
        lines.push({ text: status });
      }
    }
    if (primary) {
      plain.push(primary);
      lines.push({ text: primary, hi: true });
    }
    var i;
    for (i = 0; i < list.length; i++) {
      if (!list[i] || list[i] === primary) continue;
      plain.push(list[i]);
      lines.push({ text: list[i] });
    }
    return { plain: plain.join('\n'), lines: lines };
  }
  function isBoardOrSystemAddr(addr) {
    var e = normEmail(addr);
    if (!e) return true;
    if (/^(no-?reply|noreply|mailer-daemon|notifications?|postedloads|donotreply|do-not-reply)(\+.*)?@/i.test(e)) {
      return true;
    }
    var d = emailDomain(e);
    return /^(sylectus\.com|dat\.com|truckstop\.com|123loadboard\.com|loadboard\.com|u-?ship\.com|convoy\.com|transfix\.io)$/i.test(
      d
    );
  }
  function isSkipCarrierAddr(addr) {
    return !normEmail(addr) || isSelfOrCoworkerAddr(addr) || isBoardOrSystemAddr(addr);
  }
  var addrMcMem = null;
  function dropExpiredAddrMc(map) {
    var now = Date.now();
    Object.keys(map || {}).forEach(function (k) {
      var rec = map[k];
      if (!rec || !rec.ts || now - rec.ts > ADDR_MC_TTL) delete map[k];
    });
  }
  function loadAddrMcMap() {
    if (addrMcMem) {
      dropExpiredAddrMc(addrMcMem);
      return addrMcMem;
    }
    try {
      addrMcMem = JSON.parse(GM_getValue(ADDR_MC_KEY, '{}') || '{}');
    } catch (e) {
      addrMcMem = {};
    }
    if (!addrMcMem || typeof addrMcMem !== 'object') addrMcMem = {};
    dropExpiredAddrMc(addrMcMem);
    return addrMcMem;
  }
  var addrMcWriteTimer = 0;
  function saveAddrMcMap() {
    if (addrMcWriteTimer) return;
    addrMcWriteTimer = setTimeout(function () {
      addrMcWriteTimer = 0;
      try {
        GM_setValue(ADDR_MC_KEY, JSON.stringify(addrMcMem || {}));
      } catch (e) {}
    }, 700);
  }
  function attrThreadId(el) {
    if (!el || !el.getAttribute) return '';
    var id = String(
      el.getAttribute('data-legacy-thread-id') ||
        el.getAttribute('data-thread-perm-id') ||
        el.getAttribute('data-thread-id') ||
        ''
    );
    if (id.charAt(0) === '#') id = id.slice(1);
    return id;
  }
  function hashThreadId() {
    var hash = String(location.hash || '');
    if (!hash) return '';
    var tagged = hash.match(/(?:thread-f:|thread-a:|th\/)([A-Za-z0-9:_-]+)/i);
    if (tagged) return tagged[1];
    var parts = hash.replace(/^#\/?/, '').split('/');
    var skip =
      /^(inbox|sent|drafts|starred|snoozed|important|chats|spam|trash|all|scheduled|search|label|category|advsearch|settings|imp|n|f)$/i;
    var i;
    for (i = parts.length - 1; i >= 0; i--) {
      var p = decodeURIComponent(parts[i] || '').split('?')[0];
      if (!p || skip.test(p) || p.length < 8) continue;
      if (/^FMfc/i.test(p) || /^[0-9a-f]{12,}$/i.test(p) || p.length >= 16) return p;
    }
    return '';
  }
  function gmailThreadId(node) {
    var memo = memoTask();
    if (memo.tids.has(node)) return memo.tids.get(node);
    var tid = findGmailThreadId(node);
    memo.tids.set(node, tid);
    return tid;
  }
  function findGmailThreadId(node) {
    var start = node;
    if (node && node.querySelector) {
      var h2s = node.querySelectorAll('h2.hP, h2[data-thread-perm-id], h2[data-legacy-thread-id]');
      var i;
      for (i = 0; i < h2s.length; i++) {
        if (isShown(h2s[i])) {
          start = h2s[i];
          break;
        }
      }
    }
    var n = start;
    var hops = 0;
    while (n && n !== document.body && hops < 20) {
      if (n.matches && n.matches('tr.zA')) break;
      var id = attrThreadId(n);
      if (id) return id;
      var listish = n.querySelectorAll && n.querySelectorAll('tr.zA').length > 3;
      if (!listish && n.querySelector) {
        var marked = n.querySelector(
          '[data-legacy-thread-id], [data-thread-perm-id], [data-thread-id]'
        );
        if (marked && !(marked.closest && marked.closest('tr.zA'))) {
          var fromEl = attrThreadId(marked);
          if (fromEl) return fromEl;
        }
      }
      n = n.parentElement;
      hops++;
    }
    return hashThreadId();
  }
  function addrMcKey(tid, email) {
    return String(tid || '') + '\x1e' + String(email || '');
  }
  function rememberAddrMc(addr, mcs, tid) {
    var e = normEmail(addr);
    tid = String(tid || '');
    if (!e || !tid || isSkipCarrierAddr(e)) return;
    var list = [];
    var i;
    for (i = 0; i < (mcs || []).length; i++) {
      var mc = mcs[i];
      if (!mc || shouldIgnore(mc) || list.indexOf(mc) >= 0) continue;
      list.push(mc);
    }
    if (!list.length) return;
    var map = loadAddrMcMap();
    var key = addrMcKey(tid, e);
    var prev = map[key];
    var merged = [];
    var seen = {};
    function pushMc(x) {
      if (!x || seen[x] || shouldIgnore(x)) return;
      seen[x] = true;
      merged.push(x);
    }
    if (prev && prev.mcs && prev.ts && Date.now() - prev.ts <= ADDR_MC_TTL) {
      var p;
      for (p = 0; p < prev.mcs.length; p++) pushMc(prev.mcs[p]);
    }
    for (i = 0; i < list.length; i++) pushMc(list[i]);
    if (prev && prev.mcs && prev.mcs.length === merged.length) {
      var same = true;
      var j;
      for (j = 0; j < merged.length; j++) {
        if (prev.mcs[j] !== merged[j]) {
          same = false;
          break;
        }
      }
      if (same) return;
    }
    map[key] = { mcs: merged, ts: Date.now() };
    addrMcMem = map;
    saveAddrMcMap();
  }
  function assignedMcsForAddr(addr, tid) {
    var e = normEmail(addr);
    tid = String(tid || '');
    if (!e || !tid) return [];
    var rec = loadAddrMcMap()[addrMcKey(tid, e)];
    if (!rec || !rec.ts || Date.now() - rec.ts > ADDR_MC_TTL) return [];
    var out = [];
    var i;
    for (i = 0; i < (rec.mcs || []).length; i++) {
      var mc = rec.mcs[i];
      if (!mc || shouldIgnore(mc) || out.indexOf(mc) >= 0) continue;
      if (threadCutSnippetMc(mc)) continue;
      out.push(mc);
    }
    return out;
  }
  // Highway's email list is only known once the carrier detail came back. Until then, or when the
  // lookup failed, show a grey "Domain ?" instead of a red "Domain Mismatch".
  function hwyEmailsKnown(h) {
    if (!h || h.nocache || h.login) return false;
    if (!h.id) return true;
    if (Array.isArray(h.emails) && h.emails.length) return true;
    return typeof h.xd === 'string' && h.xd.indexOf('d') >= 0;
  }
  function domainBadgeFor(gmailAddr, h) {
    if (hwyEmailsKnown(h)) return domainBadge(gmailAddr, (h && h.emails) || []);
    var from = normEmail(gmailAddr);
    if (!from || isSelfOrCoworkerAddr(from)) return domainBadge(gmailAddr, []);
    return {
      text: 'Domain ?',
      cls: 'hwy-mc-wait',
      title: 'Waiting for Highway\'s email list for this carrier (or the lookup failed). The check fills in when it arrives.',
      fast: true
    };
  }
  function domainBadge(gmailAddr, hwyEmails) {
    var from = normEmail(gmailAddr);
    if (!from) {
      return {
        text: 'No carrier email',
        cls: 'hwy-mc-wait',
        title: domainTipText('', 'none', hwyEmails),
        fast: true
      };
    }
    if (isSelfOrCoworkerAddr(from)) {
      return {
        text: 'Team email',
        cls: 'hwy-mc-wait',
        title: domainTipText(from, 'team', hwyEmails),
        fast: true
      };
    }
    var g = emailDomain(from);
    if (!g) return null;
    var brand = publicMailBrand(g);
    if (hwyHasExactEmail(from, hwyEmails)) {
      return {
        text: brand || 'Domain',
        cls: 'hwy-mc-pass',
        title: domainTipText(from, 'exact', hwyEmails),
        fast: true,
        check: true
      };
    }
    if (brand) {
      if (hwyHasPublicBrand(hwyEmails, brand)) {
        return {
          text: 'Unmatched',
          cls: 'hwy-mc-unmatch',
          title: domainTipText(from, 'unmatched', hwyEmails),
          fast: true
        };
      }
      return {
        text: 'Bad email',
        cls: 'hwy-mc-fail',
        title: domainTipText(from, 'bad', hwyEmails),
        fast: true
      };
    }
    if (domainMatch(from, hwyEmails)) {
      return {
        text: 'Domain',
        cls: 'hwy-mc-pass',
        title: domainTipText(from, 'domain', hwyEmails),
        fast: true,
        check: true
      };
    }
    return {
      text: 'Domain Mismatch',
      cls: 'hwy-mc-fail',
      title: domainTipText(from, 'nomatch', hwyEmails),
      fast: true
    };
  }
  function normConnStatus(status) {
    return String(status || '').toLowerCase().replace(/[\s-]+/g, '_');
  }
  function connKind(status) {
    var s = normConnStatus(status);
    if (s === 'onboarded' || s === 'connected') return 'connected';
    return 'none';
  }
  function isDnuStatus(status) {
    var s = normConnStatus(status);
    return s === 'do_not_dispatch' || s === 'do_not_use';
  }
  function isHwyBadgeSkipClass(cls) {
    return /(^|\s)(hwy-mc-badges)(\s|$)/.test(String(cls || ''));
  }
  function stripBadgeClassChunks(html) {
    var s = String(html || '');
    function stripOne(cls) {
      var needle = 'class="' + cls;
      var guard = 0;
      var idx;
      while (guard++ < 40 && (idx = s.indexOf(needle)) >= 0) {
        var start = s.lastIndexOf('<', idx);
        if (start < 0) break;
        var depth = 0;
        var i = start;
        var end = -1;
        while (i < s.length) {
          if (s.slice(i, i + 5).toLowerCase() === '<span') {
            depth += 1;
            i += 5;
            continue;
          }
          if (s.slice(i, i + 7).toLowerCase() === '</span>') {
            depth -= 1;
            i += 7;
            if (depth === 0) {
              end = i;
              break;
            }
            continue;
          }
          i += 1;
        }
        if (end < 0) break;
        s = s.slice(0, start) + s.slice(end);
      }
    }
    stripOne('hwy-mc-badges');
    stripOne('ss-fast-tip');
    return s.replace(/[ \t\u00a0]{2,}/g, ' ');
  }

  var BASIC_MEASURE_KEYS = [
    ['unsafe_driving_measure', 'Unsafe Driving'],
    ['hos_compliance_measure', 'HOS'],
    ['vehicle_maintenance_measure', 'Vehicle'],
    ['substance_alcohol_measure', 'Substances'],
    ['controlled_substance_measure', 'Substances'],
    ['driver_fitness_measure', 'Fitness']
  ];
  function latestSmsBasics(obj) {
    var list = obj && obj.sms_basics;
    if (!Array.isArray(list) || !list.length) return null;
    var copy = list.slice();
    copy.sort(function (a, b) {
      return String((b && b.file_date) || '').localeCompare(String((a && a.file_date) || ''));
    });
    return copy[0];
  }
  function pickSafetyDetail(obj) {
    var latest = latestSmsBasics(obj);
    if (!latest) return null;
    var parts = [];
    var seen = {};
    var shown = null;
    var i;
    for (i = 0; i < BASIC_MEASURE_KEYS.length; i++) {
      var key = BASIC_MEASURE_KEYS[i][0];
      var label = BASIC_MEASURE_KEYS[i][1];
      if (seen[label]) continue;
      if (latest[key] == null || latest[key] === '') continue;
      var n = Number(latest[key]);
      if (isNaN(n)) continue;
      seen[label] = true;
      parts.push({ label: label, value: n });
      if (key === 'unsafe_driving_measure') shown = n;
    }
    if (shown == null && parts.length) shown = parts[0].value;
    if (shown == null) return null;
    return { value: shown, parts: parts, date: latest.file_date || null };
  }
  function pickSafety(obj) {
    var d = pickSafetyDetail(obj);
    return d ? d.value : null;
  }
  function safetyClass(score) {
    if (score == null || score === '' || isNaN(Number(score))) return 'hwy-mc-wait';
    var n = Number(score);
    var t = loadThresh();
    if (n <= t.safetyGreen) return 'hwy-mc-pass';
    if (n > t.safetyRed) return 'hwy-mc-fail';
    if (n <= t.safetyYellow) return 'hwy-mc-basic-mid';
    return 'hwy-mc-fail';
  }
  function safetyTitle(detail) {
    if (!detail || !detail.parts || !detail.parts.length) return detail && detail.value != null ? 'Safety score ' + formatSafety(detail.value) : 'Highway safety score';
    var bits = detail.parts.map(function (p) {
      return p.label + ' ' + formatSafety(p.value);
    });
    var extra = detail.date ? '  ·  ' + detail.date : '';
    return 'Unsafe Driving shown: ' + bits.join('  ·  ') + extra;
  }
  function logoImg(src, alt) {
    var img = document.createElement('img');
    img.className = 'hwy-mc-logo';
    img.src = src;
    img.alt = alt || '';
    img.width = 16;
    img.height = 16;
    img.decoding = 'async';
    img.draggable = false;
    return img;
  }

  var settingsMem = null;
  function loadSettings() {
    if (settingsMem) return settingsMem;
    var parsed = null;
    try {
      var raw = GM_getValue(SETTINGS_KEY, 'null');
      if (!raw || raw === 'null') raw = GM_getValue('hwy_c411_badge_settings_v2', 'null');
      parsed = JSON.parse(raw);
    } catch (e) {
      parsed = null;
    }
    settingsMem = mergeSettings(parsed);
    var equipFlip = !parsed || parsed.equipMig !== 1;
    var bothUi = !!(parsed && parsed.ui && parsed.ui !== 'bar');
    if (equipFlip) {
      ['truckPlate', 'trailerPlate', 'truckVin'].forEach(function (id) {
        settingsMem.hwy.forEach(function (row) {
          if (row.id === id) row.on = false;
        });
      });
      settingsMem.equipMig = 1;
    }
    if (bothUi) settingsMem.ui = 'bar';
    // One-time (2026.50.1.5): move a saved "Newest messages" 20 to the new default 10 (once).
    var depthMig = settingsMem.msgDepthMigrated10 !== 1;
    if (depthMig) {
      if (parsed && Number(parsed.msgDepth) === 20) {
        settingsMem.msgDepth = 10;
      }
      settingsMem.msgDepthMigrated10 = 1;
    }
    // One-time (2026.50.1.7): a saved "email" display moves to "summary" once.
    var dispMig = settingsMem.displayMigratedSummary !== 1;
    if (dispMig) {
      settingsMem.display = 'summary';
      settingsMem.displayMigratedSummary = 1;
    }
    // One-time (2026.50.2.2): "One summary bar" for ALL users. A saved "Per-email" choice moves to
    // "summary" once on upgrade. A choice made after this (flag already set) is kept, and the
    // Per-email option stays in the settings panel.
    var dispMig22 = settingsMem.displayMigratedSummary22 !== 1;
    if (dispMig22) {
      settingsMem.display = 'summary';
      settingsMem.displayMigratedSummary22 = 1;
    }
    // Save the flags too, otherwise a 20 or a per-email choice made later would be migrated again.
    if (equipFlip || bothUi || depthMig || dispMig || dispMig22 || (parsed && !parsed.layoutVer)) saveSettings(settingsMem);
    return settingsMem;
  }
  function isPaused() {
    var s = loadSettings();
    return !!(s && s.paused);
  }
  // Display mode: 'summary' = one bar for the open thread (default), 'email' = a bar on top of each email.
  function summaryMode() {
    var s = loadSettings();
    return !!(s && s.display === 'summary');
  }
  function shareIconOn() {
    var s = loadSettings();
    return !!(s && s.shareIcon === true);
  }
  function saveSettings(s) {
    var wasPaused = !!(settingsMem && settingsMem.paused);
    settingsMem = s;
    try {
      GM_setValue(SETTINGS_KEY, JSON.stringify(s));
    } catch (e) {}
    try {
      if (s && s.paused) {
        if (typeof applyPausedState === 'function') applyPausedState();
        return;
      }
      if (wasPaused) {
        if (typeof applyPausedState === 'function') applyPausedState();
        return;
      }
      if (typeof applyUiMode === 'function') applyUiMode();
    } catch (e2) {}
  }
  // Highway or Carrier411 can be switched off in settings (for users who only have one).
  // Off means: no lookups, no chips, no sign-in notices, and saved results are hidden.
  function srcOn(which) {
    var s = loadSettings();
    return !(s && s.src && s.src[which] === false);
  }
  function extrasOn(which, ids) {
    var list = loadSettings()[which] || [];
    return list.some(function (x) {
      return x.on && ids.indexOf(x.id) >= 0;
    });
  }
  function extrasOnSig() {
    var s = loadSettings();
    function pack(list) {
      var i;
      var out = '';
      for (i = 0; i < (list || []).length; i++) {
        out += (list[i].id || '') + (list[i].on ? '1' : '0');
      }
      return out;
    }
    return pack(s.hwy) + '|' + pack(s.c411) + '|' + (srcOn('hwy') ? 1 : 0) + (srcOn('c411') ? 1 : 0);
  }
  function threshSig() {
    var t = loadThresh();
    return [t.unitsMin, t.cargoMinK, t.safetyGreen, t.safetyYellow, t.safetyRed, t.authAgeYears].join(',');
  }

  var hwyCacheMem = null;
  var c411CacheMem = null;
  var cacheWriteTimer = 0;
  // Only write what changed. Every GM_setValue is copied to every open Gmail tab, so writing an
  // unchanged cache on each tab switch made all other tabs reload and repaint.
  var hwyCacheDirty = false;
  var c411CacheDirty = false;
  function resetHwyCacheOnUpdate() {
    var seen = '';
    try {
      seen = String(GM_getValue(CACHE_VER_KEY, '') || '');
    } catch (e) {}
    if (seen === SCRIPT_VERSION) return;
    hwyCacheMem = {};
    try {
      GM_setValue(CACHE_KEY, '{}');
    } catch (e2) {}
    try {
      GM_setValue(CACHE_VER_KEY, SCRIPT_VERSION);
    } catch (e3) {}
  }
  function persistCaches() {
    if (cacheWriteTimer) clearTimeout(cacheWriteTimer);
    cacheWriteTimer = 0;
    if (addrMcWriteTimer) {
      clearTimeout(addrMcWriteTimer);
      addrMcWriteTimer = 0;
      try {
        GM_setValue(ADDR_MC_KEY, JSON.stringify(addrMcMem || {}));
      } catch (eAddr) {}
    }
    try {
      if (hwyCacheDirty && hwyCacheMem) {
        hwyCacheDirty = false;
        // Another tab may have saved carriers since we read the cache: keep the newest of each.
        var hwyDisk = {};
        try {
          hwyDisk = JSON.parse(GM_getValue(CACHE_KEY, '{}') || '{}') || {};
        } catch (eDisk) {}
        Object.keys(hwyDisk).forEach(function (k) {
          var theirs = hwyDisk[k];
          var mine = hwyCacheMem[k];
          if (!theirs) return;
          if (!mine) {
            hwyCacheMem[k] = theirs;
            return;
          }
          var sameCarrier = theirs.id && mine.id && theirs.id === mine.id;
          if (sameCarrier) {
            var first = (theirs.ts || 0) > (mine.ts || 0) ? theirs : mine;
            hwyCacheMem[k] = mergeHwyParts(first, first === theirs ? mine : theirs);
          } else if ((theirs.ts || 0) > (mine.ts || 0)) hwyCacheMem[k] = theirs;
        });
        dropStaleCache(hwyCacheMem);
        GM_setValue(CACHE_KEY, JSON.stringify(hwyCacheMem));
      }
    } catch (e) {}
    try {
      if (!c411CacheMem || !c411CacheDirty) return;
      c411CacheDirty = false;
      var disk = {};
      try {
        disk = JSON.parse(GM_getValue(C411_CACHE_KEY, '{}') || '{}');
      } catch (e2) {}
      var merged = disk || {};
      Object.keys(c411CacheMem).forEach(function (k) {
        var mine = c411CacheMem[k];
        var theirs = merged[k];
        if (!theirs || (mine && mine.ts && (!theirs.ts || mine.ts >= theirs.ts))) merged[k] = mine;
      });
      c411CacheMem = merged;
      GM_setValue(C411_CACHE_KEY, JSON.stringify(merged));
    } catch (e3) {}
  }
  function scheduleCacheWrite() {
    if (cacheWriteTimer) return;
    cacheWriteTimer = setTimeout(persistCaches, 800);
  }
  function readCache() {
    if (hwyCacheMem) return hwyCacheMem;
    try {
      hwyCacheMem = JSON.parse(GM_getValue(CACHE_KEY, '{}') || '{}');
    } catch (e) {
      hwyCacheMem = {};
    }
    return hwyCacheMem;
  }
  function writeCache(obj) {
    hwyCacheMem = obj || {};
    hwyCacheDirty = true;
    scheduleCacheWrite();
  }
  function readC411Cache() {
    if (c411CacheMem) return c411CacheMem;
    try {
      c411CacheMem = JSON.parse(GM_getValue(C411_CACHE_KEY, '{}') || '{}');
    } catch (e) {
      c411CacheMem = {};
    }
    if (!c411CacheMem || typeof c411CacheMem !== 'object' || Array.isArray(c411CacheMem)) c411CacheMem = {};
    var folded = foldC411CacheKeys(c411CacheMem);
    c411CacheMem = folded.all;
    if (folded.changed) {
      try {
        GM_setValue(C411_CACHE_KEY, JSON.stringify(c411CacheMem));
      } catch (e2) {}
    }
    return c411CacheMem;
  }
  function writeC411Cache(obj) {
    c411CacheMem = obj || {};
    c411CacheDirty = true;
    scheduleCacheWrite();
  }
  function dropC411LoginCache() {
    var all = readC411Cache();
    var mc;
    var changed = false;
    for (mc in all) {
      if (!Object.prototype.hasOwnProperty.call(all, mc)) continue;
      if (all[mc] && (all[mc].login || all[mc].error)) {
        delete all[mc];
        changed = true;
      }
    }
    if (changed) writeC411Cache(all);
  }
  function sameLocalDay(ts) {
    if (!ts) return false;
    var a = new Date(ts);
    var b = new Date();
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }
  function cacheStillGood(hit) {
    if (!hit || !hit.ts) return false;
    if (hit.login || hit.error) return Date.now() - hit.ts < 2 * 60 * 1000;
    return sameLocalDay(hit.ts);
  }
  var CACHE_MAX = 80;
  function dropStaleCache(all) {
    Object.keys(all).forEach(function (k) {
      if (!cacheStillGood(all[k])) delete all[k];
    });
    var keys = Object.keys(all);
    if (keys.length <= CACHE_MAX) return;
    keys.sort(function (a, b) {
      return (all[a].ts || 0) - (all[b].ts || 0);
    });
    var i;
    for (i = 0; i < keys.length - CACHE_MAX; i++) delete all[keys[i]];
  }
  function getC411Cached(mc) {
    mc = normMc(mc);
    if (!mc) return null;
    var all = readC411Cache();
    var hit = all[mc];
    if (!cacheStillGood(hit)) return null;
    if (hit.login || hit.error) return null;
    if (extrasOn('c411', ['rating']) && hit.extras !== 2) return null;
    if (hit.ok && !Object.prototype.hasOwnProperty.call(hit, 'effectiveMonths')) return null;
    if (hit.ok && !Object.prototype.hasOwnProperty.call(hit, 'c411Phone')) return null;
    return hit;
  }
  function setC411Cached(mc, data, startedAt) {
    mc = normMc(mc);
    if (!mc || !data) return;
    var all = readC411Cache();
    var prev = all[mc];
    if (!c411ShouldStore(prev, data, startedAt == null ? Date.now() : startedAt, Date.now())) return;
    all[mc] = {
      ok: data.ok !== false && !data.login && !data.error,
      hasFg: !!data.hasFg,
      date: data.date || null,
      type: data.type || null,
      count: data.count || 0,
      cargoAmt: data.cargoAmt == null ? null : data.cargoAmt,
      bipdAmt: data.bipdAmt == null ? null : data.bipdAmt,
      rating: data.rating || null,
      authority: data.authority || null,
      authMonths: data.authMonths == null ? null : data.authMonths,
      authKind: data.authKind || '',
      authSince: data.authSince || '',
      startedDate: data.startedDate || '',
      startedMonths: data.startedMonths == null ? null : data.startedMonths,
      nameChange: data.nameChange || null,
      addrChanges: data.addrChanges || 0,
      phoneChanges: data.phoneChanges || 0,
      recent90dChange: !!data.recent90dChange,
      effectiveMonths: data.effectiveMonths == null ? null : data.effectiveMonths,
      majorChange5y: !!data.majorChange5y,
      c411Phone: data.c411Phone || '',
      c411Phone10: data.c411Phone10 || '',
      name: cleanCarrierName(data.name) || null,
      related: !!data.related,
      loss: !!data.loss,
      items: Array.isArray(data.items) ? data.items.slice(0, 2) : [],
      extras: 2,
      login: !!data.login,
      error: !!data.error,
      ts: Date.now()
    };
    dropStaleCache(all);
    writeC411Cache(all);
  }

  function docketFromMc(mc) {
    var d = digits(mc);
    if (d.length < 6) d = ('000000' + d).slice(-6);
    return 'MC' + d;
  }
  function hwyExtrasWant(hit) {
    var w = '';
    if (extrasOn('hwy', ['domain', 'alerts']) || !(hit && hit.assessment)) w += 'd';
    if (extrasOn('hwy', ['safety'])) w += 's';
    if (extrasOn('hwy', ['connection', 'dnu'])) w += 'c';
    if (extrasOn('hwy', ['cargo', 'bipd', 'gl'])) w += 'i';
    return w;
  }
  function cacheNeedsHwyExtras(hit) {
    if (!hit) return true;
    // Extras finished for this record: done, even when Highway has no value for a field
    // (a carrier with no safety score used to refetch detail+safety+connections on every paint).
    if (hit.id && hit.xd) {
      if (extrasOn('hwy', ['connection']) && connDateMissing(hit)) return true;
      var need = hwyExtrasWant(hit);
      var k;
      for (k = 0; k < need.length; k++) if (hit.xd.indexOf(need.charAt(k)) < 0) return true;
      return false;
    }
    if (hit.id) return true;
    if (extrasOn('hwy', ['safety']) && hit.safety == null) return true;
    if (extrasOn('hwy', ['connection', 'dnu']) && hit.connStatus === undefined) return true;
    if (extrasOn('hwy', ['domain']) && !Array.isArray(hit.emails)) return true;
    if (extrasOn('hwy', ['cargo']) && hit.cargoAmt == null) return true;
    if (extrasOn('hwy', ['bipd']) && hit.bipdAmt == null) return true;
    if (extrasOn('hwy', ['gl']) && hit.glAmt == null) return true;
    if (hit.name && hit.dot == null) return true;
    return false;
  }
  function getCached(mc) {
    var all = readCache();
    var hit = all[mc];
    if (!hit || !hit.ts || hit.login) return null;
    if (!sameLocalDay(hit.ts)) return null;
    return hit;
  }
  var HWY_PART_FIELDS = {
    d: ['emails', 'alerts', 'alertTypes', 'phone'],
    s: ['safety', 'safetyParts', 'safetyDate'],
    c: ['connStatus', 'dnu', 'dnuNote', 'connAt', 'dnuBy', 'dnuAt', 'invBy', 'invAt', 'cmpBy', 'cmpAt'],
    i: ['cargoAmt', 'bipdAmt', 'glAmt']
  };
  function hwyPartLetters(rec) {
    var x = rec && typeof rec.xd === 'string' ? rec.xd : '';
    return x === '-' ? '' : x;
  }
  // A copy of base plus every part that other finished and base did not (same Highway carrier only).
  function mergeHwyParts(base, other) {
    if (!base || !other || !base.id || base.id !== other.id) return base;
    var have = hwyPartLetters(base);
    var theirs = hwyPartLetters(other);
    var out = null;
    var i;
    for (i = 0; i < theirs.length; i++) {
      var L = theirs.charAt(i);
      if (have.indexOf(L) >= 0 || !HWY_PART_FIELDS[L]) continue;
      if (!out) {
        out = {};
        Object.keys(base).forEach(function (k) {
          out[k] = base[k];
        });
      }
      HWY_PART_FIELDS[L].forEach(function (f) {
        out[f] = other[f];
      });
      have += L;
    }
    if (!out) return base;
    out.xd = have;
    return out;
  }
  function setCached(mc, data) {
    var all = readCache();
    var prev = all[mc] || {};
    var vehicles = Array.isArray(data.vehicles)
      ? data.vehicles
      : Array.isArray(prev.vehicles)
        ? prev.vehicles
        : undefined;
    all[mc] = {
      name: cleanCarrierName(data.name) || nameFromCarrierObj(data) || null,
      assessment: data.assessment || null,
      partialWhy: Array.isArray(data.partialWhy) ? data.partialWhy : Array.isArray(prev.partialWhy) ? prev.partialWhy : undefined,
      fleet: data.fleet == null ? null : data.fleet,
      safety: data.safety == null ? null : data.safety,
      safetyParts: data.safetyParts || null,
      safetyDate: data.safetyDate || null,
      alerts: data.alerts == null ? null : data.alerts,
      alertTypes: data.alertTypes || null,
      cargoAmt: data.cargoAmt == null ? null : data.cargoAmt,
      bipdAmt: data.bipdAmt == null ? null : data.bipdAmt,
      glAmt: data.glAmt == null ? null : data.glAmt,
      connStatus: data.connStatus == null ? null : data.connStatus,
      dnu: !!data.dnu,
      dnuNote: data.dnuNote || '',
      connAt: typeof data.connAt === 'string' ? data.connAt : undefined,
      dnuBy: data.dnuBy || '',
      dnuAt: data.dnuAt || '',
      invBy: data.invBy || '',
      invAt: typeof data.invAt === 'string' ? data.invAt : undefined,
      cmpBy: data.cmpBy || '',
      cmpAt: data.cmpAt || '',
      emails: Array.isArray(data.emails) ? data.emails : [],
      phone: typeof data.phone === 'string' ? data.phone : undefined,
      xd: typeof data.xd === 'string' ? data.xd : '',
      id: data.id || null,
      dot: data.dot ? String(data.dot) : '',
      ts: Date.now()
    };
    if (vehicles) all[mc].vehicles = vehicles;
    if (prev.id && prev.id === all[mc].id) all[mc] = mergeHwyParts(all[mc], prev);
    dropStaleCache(all);
    writeCache(all);
  }

  function hwyLoginError() {
    var err = new Error('login');
    err.code = 'login';
    err.sure = false;
    return err;
  }
  function hwyLogoutEvidence(res) {
    var text = String((res && res.responseText) || '');
    if (/Just a moment/i.test(text) || /challenges\.cloudflare\.com/i.test(text)) return false;
    var status = res && res.status;
    var url = String((res && res.finalUrl) || '');
    if (/\/broker\/login|\/onboarding\/sign-|\/users\/sign_in|\/login/i.test(url)) return true;
    if (status === 401) return true;
    var trim = text.replace(/^\s+/, '');
    if (!trim || trim.charAt(0) === '{' || trim.charAt(0) === '[') return false;
    return /<html|<!doctype/i.test(trim) && /password|sign in|log in|broker\/login/i.test(text);
  }
  function looksLikeHwyLogin(res) {
    if (hwyLogoutEvidence(res)) return true;
    var text = String((res && res.responseText) || '');
    if (/Just a moment/i.test(text) || /challenges\.cloudflare\.com/i.test(text)) return false;
    var status = res && res.status;
    return status === 401 || status === 403;
  }
  var hwyAborts = {};
  function dropHwyAbort(mc, h) {
    var list = hwyAborts[mc];
    if (!list) return;
    var at = list.indexOf(h);
    if (at >= 0) list.splice(at, 1);
    if (!list.length) delete hwyAborts[mc];
  }
  function abortHwy(mc) {
    var list = hwyAborts[mc];
    delete hwyAborts[mc];
    if (!list) return;
    var i;
    for (i = 0; i < list.length; i++) {
      try {
        if (list[i] && typeof list[i].abort === 'function') list[i].abort();
      } catch (e) {}
    }
  }
  function gmGet(url, mc) {
    return new Promise(function (resolve, reject) {
      var settled = false;
      var h = null;
      function finish(fn, arg) {
        if (settled) return;
        settled = true;
        if (mc && h) dropHwyAbort(mc, h);
        fn(arg);
      }
      h = GM_xmlhttpRequest({
        method: 'GET',
        url: url,
        anonymous: false,
        timeout: 10000,
        headers: { Accept: 'application/json' },
        onload: function (res) {
          if (looksLikeHwyLogin(res)) {
            var loginErr = hwyLoginError();
            loginErr.sure = hwyLogoutEvidence(res);
            finish(reject, loginErr);
            return;
          }
          if (res.status < 200 || res.status >= 300) {
            finish(reject, new Error('HTTP ' + res.status));
            return;
          }
          try {
            finish(resolve, JSON.parse(res.responseText));
          } catch (e) {
            if (looksLikeHwyLogin(res) || /<html|<!doctype/i.test(res.responseText || '')) {
              var loginErr2 = hwyLoginError();
              loginErr2.sure = hwyLogoutEvidence(res);
              finish(reject, loginErr2);
              return;
            }
            finish(reject, e);
          }
        },
        onerror: function () {
          finish(reject, new Error('network'));
        },
        ontimeout: function () {
          finish(reject, new Error('timeout'));
        },
        onabort: function () {
          finish(reject, new Error('abort'));
        }
      });
      if (mc && h && !settled) {
        if (!hwyAborts[mc]) hwyAborts[mc] = [];
        hwyAborts[mc].push(h);
      }
    });
  }

  function stripHtml(html) {
    return String(html || '')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, '\n')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&#36;/g, '$')
      .replace(/&amp;/gi, '&');
  }
  function parseDollarLine(s) {
    var m = String(s || '').match(/\$[\s]*([\d,]+(?:\.\d+)?)/);
    if (m) {
      var n = Number(m[1].replace(/,/g, ''));
      return isFinite(n) ? n : null;
    }
    m = String(s || '').match(/\b(\d{1,3}(?:,\d{3}){1,3})\b/);
    if (m) {
      var n2 = Number(m[1].replace(/,/g, ''));
      return isFinite(n2) && n2 >= 5000 ? n2 : null;
    }
    return null;
  }
  function parseC411Coverage(plain) {
    var text = String(plain || '');
    var start = text.search(/Insurance Status/i);
    if (start < 0) start = text.search(/\bBIPD\s*(\/Primary)?\b/i);
    if (start < 0) return { cargoAmt: null, bipdAmt: null };
    var slice = text.slice(start, start + 4000);
    var cut = slice.search(/\n\s*(Inspections|Crashes|Census Data|SMS BASIC|Reported Items)\b/i);
    if (cut > 80) slice = slice.slice(0, cut);
    var lines = slice.split(/\n+/).map(function (l) {
      return l.replace(/\s+/g, ' ').trim();
    }).filter(Boolean);
    var bipdAmt = null;
    var cargoAmt = null;
    var pending = [];
    var loose = [];
    var i;
    for (i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (/FILED|REQUIRED|CARGOREQ|BIPDREQ/i.test(line) && parseDollarLine(line) == null) continue;
      var dol = parseDollarLine(line);
      var isBipd = /\bBIPD\b/i.test(line);
      var isCargo = /\bCARGO\b/i.test(line) && !/claim|guard/i.test(line);
      if (isBipd && dol != null) bipdAmt = dol;
      else if (isCargo && dol != null) cargoAmt = dol;
      else if (isBipd) pending.push('bipd');
      else if (isCargo) pending.push('cargo');
      else if (dol != null) loose.push(dol);
    }
    var j = 0;
    for (i = 0; i < pending.length && j < loose.length; i++) {
      if (pending[i] === 'bipd' && bipdAmt == null) bipdAmt = loose[j++];
      else if (pending[i] === 'cargo' && cargoAmt == null) cargoAmt = loose[j++];
    }
    if (bipdAmt == null && /BIPD[\s\S]{0,100}\bNONE\b/i.test(slice)) bipdAmt = 0;
    if (cargoAmt == null && /CARGO[\s\S]{0,100}\bNONE\b/i.test(slice)) cargoAmt = 0;
    return { cargoAmt: cargoAmt, bipdAmt: bipdAmt };
  }

  function prettyFgReason(s) {
    var t = String(s || '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    if (!t) return '';
    if (/unethical or deceptive business practices/.test(t)) {
      return 'Unethical or deceptive business practices';
    }
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function fgDateMs(s) {
    var c = compactFgDate(s);
    var m = String(c || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (!m) return 0;
    var y = Number(m[3]);
    if (y < 100) y += 2000;
    return Date.UTC(y, Number(m[1]) - 1, Number(m[2]));
  }
  function fgItemsFromPlain(plain) {
    var start = String(plain || '').search(/Reported Items/i);
    if (start < 0) return [];
    var slice = String(plain).slice(start, start + 2500);
    var cut = slice.search(/Carrier Qualification|BASIC PERCENTILE|Insurance Status/i);
    if (cut > 40) slice = slice.slice(0, cut);
    var lines = slice.split(/\n+/);
    var dateRe = /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4})/i;
    var reasons = [];
    var dates = [];
    var i;
    for (i = 0; i < lines.length; i++) {
      var line = lines[i].replace(/\s+/g, ' ').trim();
      if (!line) continue;
      var dm = line.match(dateRe);
      if (dm) {
        dates.push(dm[1]);
        continue;
      }
      if (/^reported items$/i.test(line) || /view report|freightguard|submitted by|days$/i.test(line)) continue;
      if (!/^[A-Za-z][A-Za-z0-9 /,&'-]{3,70}$/.test(line)) continue;
      var reason = prettyFgReason(line);
      if (reason) reasons.push(reason);
    }
    var out = [];
    var n = Math.max(reasons.length, dates.length);
    for (i = 0; i < n; i++) {
      if (!reasons[i]) continue;
      out.push({ date: dates[i] || '', type: reasons[i] });
    }
    return out;
  }
  function fgShownItems(items) {
    var list = items || [];
    var now = Date.now();
    var recent = [];
    var i;
    for (i = 0; i < list.length; i++) {
      var ms = fgDateMs(list[i].date);
      if (ms && now - ms < 730 * 86400000) recent.push(list[i]);
    }
    var pool = recent.length > 2 ? recent : list;
    return pool.slice(0, 2);
  }
  function fgTipText(fg) {
    var items = (fg && fg.items) || [];
    var lines = [];
    var i;
    for (i = 0; i < items.length; i++) {
      var reason = prettyFgReason(items[i].type);
      if (!reason) continue;
      var d = compactFgDate(items[i].date);
      lines.push(d ? d + ' ' + reason : reason);
    }
    if (!lines.length && fg && fg.type) {
      var one = prettyFgReason(fg.type);
      var day = compactFgDate(fg.date);
      if (one) lines.push(day ? day + ' ' + one : one);
    }
    if (fg && fg.count > 1 && fg.count > lines.length) lines.push(fg.count + ' FreightGuard reports');
    return lines.join('\n') || 'FreightGuard';
  }
  var C411_LOGGED_OUT_MARK = '<!--ss-c411-logged-out-->';
  function c411LogoutEvidence(res, html) {
    if (isC411Challenge(html)) return false;
    var url = String((res && res.finalUrl) || '');
    var status = res && res.status;
    if (/unauthorized=1|login|signin|sign_in/i.test(url)) return true;
    // Logged-out members get bounced off /manager/ pages to the public site.
    if (url && /carrier411\.com/i.test(url) && !/\/manager\//i.test(url) && !/USDOT\s+\d+/i.test(html)) return true;
    if (status === 401) return true;
    return false;
  }
  function c411MaintMonths(text) {
    var s = String(text || '').replace(/\s+/g, ' ').trim();
    if (!s || /^n\/?a\b/i.test(s)) return null;
    var y = s.match(/(\d+(?:\.\d+)?)\s*YEARS?/i);
    var m = s.match(/(\d+(?:\.\d+)?)\s*MONTHS?/i);
    if (!y && !m) return null;
    return (y ? Number(y[1]) : 0) * 12 + (m ? Number(m[1]) : 0);
  }
  function c411PickMaintained(common, contract) {
    if (common && contract) return common.months >= contract.months ? common : contract;
    return common || contract || null;
  }
  function c411TableRows(tableHtml) {
    var rows = [];
    var trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
    var tr;
    while ((tr = trRe.exec(tableHtml))) {
      var cells = [];
      var tdRe = /<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi;
      var td;
      while ((td = tdRe.exec(tr[1]))) cells.push(stripHtml(td[1]).replace(/\s+/g, ' ').trim());
      if (cells.length) rows.push(cells);
    }
    return rows;
  }
  function c411MaintainedTable(html) {
    var src = String(html || '');
    var tables = [];
    var pref = /<table\b[^>]*class\s*=\s*["'][^"']*\binsauth\b[^"']*["'][^>]*>([\s\S]*?)<\/table>/gi;
    var any = /<table\b[^>]*>([\s\S]*?)<\/table>/gi;
    var m;
    while ((m = pref.exec(src))) tables.push(m[1]);
    if (!tables.length) while ((m = any.exec(src))) tables.push(m[1]);
    var t;
    var pick = null;
    for (t = 0; t < tables.length; t++) {
      var rows = c411TableRows(tables[t]);
      function colOf(kind) {
        var re = new RegExp('\\b' + kind + '\\s+MAINTAINED\\b', 'i');
        var r, c;
        for (r = 0; r < rows.length; r++) {
          for (c = 0; c < rows[r].length; c++) if (re.test(rows[r][c])) return { row: r, col: c };
        }
        return null;
      }
      function one(kind) {
        var at = colOf(kind);
        if (!at || !rows[at.row + 1]) return null;
        var months = c411MaintMonths(rows[at.row + 1][at.col]);
        if (months == null) return null;
        var since = '';
        var r, c;
        for (r = at.row + 1; r < rows.length; r++) {
          for (c = 0; c < rows[r].length; c++) {
            if (c === at.col && /ACTIVE\s+SINCE/i.test(rows[r][c]) && rows[r + 1]) {
              since = String(rows[r + 1][at.col] || '').trim();
              if (/^n\/?a\b/i.test(since)) since = '';
              return { kind: kind.toLowerCase(), months: months, since: since };
            }
          }
        }
        return { kind: kind.toLowerCase(), months: months, since: since };
      }
      if (!pick && (colOf('COMMON') || colOf('CONTRACT'))) {
        pick = c411PickMaintained(one('COMMON'), one('CONTRACT'));
      }
    }
    if (pick && !pick.since) {
      for (t = 0; t < tables.length; t++) {
        var since = c411ActiveSinceInRows(c411TableRows(tables[t]), pick.kind);
        if (since) {
          pick.since = since;
          break;
        }
      }
    }
    return { matched: !!pick, pick: pick };
  }
  function c411ActiveSinceInRows(rows, kind) {
    var dateRe = /((?:JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER|JAN|FEB|MAR|APR|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?\s+\d{1,2},?\s+\d{4}|\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i;
    var kindRe = new RegExp('\\b' + kind + '\\s+ACTIVE\\s+SINCE\\b', 'i');
    var r;
    var c;
    var hr;
    for (r = 0; r < rows.length; r++) {
      for (c = 0; c < rows[r].length; c++) {
        var cell = rows[r][c];
        var named = kindRe.test(cell);
        var generic = /\bACTIVE\s+SINCE\b/i.test(cell) && !/\b(?:COMMON|CONTRACT|BROKER)\s+ACTIVE\s+SINCE\b/i.test(cell);
        if (!named && !generic) continue;
        if (generic) {
          var headerOk = false;
          for (hr = 0; hr < r; hr++) {
            if (rows[hr][c] && new RegExp('\\b' + kind + '\\b', 'i').test(rows[hr][c])) headerOk = true;
          }
          if (!headerOk) continue;
        }
        var dm = String(cell).match(dateRe);
        if (dm) return dm[1].replace(/\s+/g, ' ').trim();
        if (rows[r + 1] && rows[r + 1][c] && !/^n\/?a\b/i.test(rows[r + 1][c])) {
          dm = String(rows[r + 1][c]).match(dateRe);
          if (dm) return dm[1].replace(/\s+/g, ' ').trim();
        }
      }
    }
    return '';
  }
  function c411Maintained(html, plain) {
    var table = c411MaintainedTable(html);
    if (table.matched) return table.pick;
    function one(kind) {
      var re = new RegExp(kind + '\\s+MAINTAINED\\s*[:\\-]?\\s*([\\s\\S]{0,48})', 'i');
      var hit = String(plain || '').match(re);
      if (!hit) return null;
      var months = c411MaintMonths(hit[1]);
      if (months == null) return null;
      var win = String(plain || '').slice(hit.index, hit.index + 160);
      var sm = win.match(/ACTIVE\s+SINCE\s*[:\-]?\s*([A-Za-z]{3,9}\.?\s+\d{1,2},?\s+\d{4}|\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i);
      return { kind: kind.toLowerCase(), months: months, since: sm ? sm[1].replace(/\s+/g, ' ').trim() : '' };
    }
    return c411PickMaintained(one('COMMON'), one('CONTRACT'));
  }
  function authSinceLabel(s) {
    var t = String(s || '').replace(/\s+/g, ' ').trim();
    var m = t.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
    if (!m) return t;
    var y = Number(m[3]);
    if (y < 100) y += 2000;
    var names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var mo = Number(m[1]);
    var day = Number(m[2]);
    if (mo < 1 || mo > 12 || day < 1 || day > 31) return t;
    return names[mo - 1] + ' ' + day + ', ' + y;
  }
  function authSincePretty(s) {
    var t = authSinceLabel(s);
    var m = String(t || '').match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})$/);
    if (!m) return t;
    var names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var i;
    for (i = 0; i < names.length; i++) {
      if (names[i].slice(0, 3).toLowerCase() === m[1].slice(0, 3).toLowerCase()) {
        return names[i] + ' ' + Number(m[2]) + ', ' + m[3];
      }
    }
    return t;
  }
  function authAgeLabel(months) {
    if (months == null || months === '' || isNaN(Number(months))) return 'Active';
    var n = Number(months);
    var y = Math.floor(n / 12);
    var m = Math.round(n - y * 12);
    if (m === 12) {
      y += 1;
      m = 0;
    }
    if (y && m) return 'Active ' + y + 'y ' + m + 'm';
    if (y) return 'Active ' + y + 'y';
    if (m) return 'Active ' + m + 'm';
    return 'Active';
  }
  function authAgeShort(months) {
    if (months == null || months === '' || isNaN(Number(months))) return '';
    var n = Number(months);
    var y = Math.floor(n / 12);
    var m = Math.round(n - y * 12);
    if (m === 12) {
      y += 1;
      m = 0;
    }
    if (y && m) return y + 'y ' + m + 'm';
    if (y) return y + 'y';
    if (m) return m + 'm';
    return '';
  }
  function parseAuthDate(s) {
    var t = String(s || '').replace(/\s+/g, ' ').trim();
    var names = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
    var m = t.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})$/);
    if (m) {
      var mo = names[m[1].slice(0, 3).toUpperCase()];
      if (mo == null) return null;
      return new Date(Number(m[3]), mo, Number(m[2]));
    }
    m = t.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
    if (!m) return null;
    var y = Number(m[3]);
    if (y < 100) y += 2000;
    return new Date(y, Number(m[1]) - 1, Number(m[2]));
  }
  function monthsSinceDate(d) {
    if (!d || isNaN(d.getTime())) return null;
    var ms = Date.now() - d.getTime();
    if (ms < 0) return 0;
    return ms / (86400000 * 365.25 / 12);
  }
  function authDateShort(s) {
    var d = parseAuthDate(s);
    if (!d) return authSincePretty(s);
    var names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return names[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  }
  function c411NormCmp(s) {
    return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function c411Started(html, plain) {
    var m =
      String(html || '').match(/STARTED\s+([A-Za-z]{3,9}\.?\s+\d{1,2},?\s+\d{4})/i) ||
      String(plain || '').match(/STARTED\s+([A-Za-z]{3,9}\.?\s+\d{1,2},?\s+\d{4})/i);
    if (!m) return { startedDate: '', startedMonths: null };
    var raw = m[1].replace(/\s+/g, ' ').trim();
    return { startedDate: raw, startedMonths: monthsSinceDate(parseAuthDate(raw)) };
  }
  function c411MaintSinceFallback(html, plain, maintained) {
    if (!maintained || maintained.since) return maintained;
    var m = String(html || '').match(/MAINTAINED[\s\S]{0,80}?\d+\s+YEARS?(?:\s+\d+\s+MONTHS?)?\s*\(([A-Za-z]+\s+\d{1,2},\s+\d{4})\)/i) ||
      String(plain || '').match(/MAINTAINED[\s\S]{0,80}?\d+\s+YEARS?(?:\s+\d+\s+MONTHS?)?\s*\(([A-Za-z]+\s+\d{1,2},\s+\d{4})\)/i);
    if (m) maintained.since = m[1].replace(/\s+/g, ' ').trim();
    if (maintained && !maintained.since) {
      var kindWord = maintained.kind === 'contract' ? 'CONTRACT' : 'COMMON';
      var sm = String(html || '').match(new RegExp(kindWord + '\\s+ACTIVE\\s+SINCE[\\s\\S]{0,240}?((?:JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER|JAN|FEB|MAR|APR|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\\.?\\s+\\d{1,2},?\\s+\\d{4})', 'i'));
      if (sm) maintained.since = sm[1].replace(/\s+/g, ' ').trim();
    }
    return maintained;
  }
  function c411LooksLikeAddressLine(line) {
    var s = String(line || '').trim();
    if (!s) return false;
    if (/^(PHONE|FAX|NO FAX|STREET VIEW)\b/i.test(s)) return false;
    if (/^\d/.test(s) || /^P\.?\s*O\.?\s*BOX\b/i.test(s)) return true;
    return /,\s*[A-Z]{2}\s+\d{5}(?:-\d{4})?\b/.test(s);
  }
  function c411SnapLines(tdHtml) {
    var parts = String(tdHtml || '').split(/<br\s*\/?>/i);
    var lines = [];
    var i;
    for (i = 0; i < parts.length; i++) {
      var raw = stripHtml(parts[i]).replace(/\u00a0/g, ' ');
      var t = raw.replace(/\s+/g, ' ').trim();
      // A cleared DBA is the literal line "DBA" / "DBA ". Keep it so it is not mistaken for a street.
      if (/^DBA\b/i.test(t)) {
        lines.push(t);
        continue;
      }
      if (!t || /^STREET VIEW$/i.test(t) || /^(BUSINESS|MAIL)\s+ADDRESS$/i.test(t)) continue;
      lines.push(t);
    }
    if (!lines.length) return null;
    var phone = '';
    var addr = [];
    var dba = '';
    var start = 1;
    // Line 1 is the FMCSA legal name. Line 2 is a DBA when it is marked DBA, or when it is not a street.
    if (lines[1] && (/^DBA\b/i.test(lines[1]) || !c411LooksLikeAddressLine(lines[1]))) {
      dba = lines[1].replace(/^DBA\b\s*[:\-]?\s*/i, '').trim();
      start = 2;
    }
    for (i = start; i < lines.length; i++) {
      if (/^PHONE\b/i.test(lines[i])) {
        phone = lines[i].replace(/^PHONE\s*/i, '').trim();
        continue;
      }
      if (/^(FAX|NO FAX|STREET VIEW)\b/i.test(lines[i])) continue;
      if (/^DBA\b/i.test(lines[i])) continue;
      addr.push(lines[i]);
    }
    return { name: lines[0], dba: dba, address: addr.join(', '), phone: phone };
  }
  function c411DisplayName(snap) {
    if (!snap) return '';
    return snap.dba || snap.name || '';
  }
  function c411ContactSnaps(html) {
    var src = String(html || '');
    var mark = src.match(/<a\b[^>]*\bname=["']?contactchangealert["']?[^>]*>/i);
    if (!mark) mark = src.match(/<h2[^>]*>\s*FMCSA Authority Data Contact Change History\s*<\/h2>/i);
    if (!mark || mark.index < 0) return [];
    var slice = src.slice(mark.index, mark.index + 60000);
    var tail = slice.slice(mark[0].length);
    var end = tail.search(/<a\b[^>]*\bname=/i);
    if (end >= 0) slice = slice.slice(0, mark[0].length + end);
    var hits = [];
    var re = /<strong[^>]*>\s*(\d+)\.\s*([A-Za-z]{3,9}\.?\s+\d{1,2},?\s+\d{4})\s*<\/strong>/gi;
    var hit;
    while ((hit = re.exec(slice))) hits.push({ date: hit[2].replace(/\s+/g, ' ').trim(), at: hit.index + hit[0].length });
    var snaps = [];
    var n;
    for (n = 0; n < hits.length; n++) {
      var block = slice.slice(hits[n].at, n + 1 < hits.length ? hits[n + 1].at : slice.length);
      var biz = block.search(/<strong[^>]*>\s*BUSINESS\s+ADDRESS\s*<\/strong>/i);
      var rest = biz >= 0 ? block.slice(biz) : block;
      var rowEnd = rest.search(/<\/tr>/i);
      if (rowEnd >= 0) rest = rest.slice(rowEnd + 5);
      var td = rest.match(/<td\b[^>]*\bvalign\s*=\s*["']?top["']?[^>]*>([\s\S]*?)<\/td>/i);
      var parsed = td ? c411SnapLines(td[1]) : null;
      if (!parsed) continue;
      snaps.push({ date: hits[n].date, name: parsed.name, dba: parsed.dba || '', address: parsed.address, phone: parsed.phone });
    }
    snaps.sort(function (a, b) {
      var da = parseAuthDate(a.date);
      var db = parseAuthDate(b.date);
      return (da ? da.getTime() : 0) - (db ? db.getTime() : 0);
    });
    return snaps;
  }
  function c411ContactDiff(snaps) {
    var nameChange = null;
    var addrChanges = 0;
    var phoneChanges = 0;
    var i;
    for (i = 1; i < snaps.length; i++) {
      var prev = snaps[i - 1];
      var cur = snaps[i];
      if (c411NormCmp(prev.name) && c411NormCmp(cur.name) && c411NormCmp(prev.name) !== c411NormCmp(cur.name)) {
        nameChange = {
          date: cur.date,
          fromName: c411DisplayName(prev),
          toName: c411DisplayName(cur),
          monthsAgo: monthsSinceDate(parseAuthDate(cur.date))
        };
      }
      if (c411NormCmp(prev.address) !== c411NormCmp(cur.address)) addrChanges += 1;
      if (c411NormCmp(prev.phone) !== c411NormCmp(cur.phone)) phoneChanges += 1;
    }
    return { nameChange: nameChange, addrChanges: addrChanges, phoneChanges: phoneChanges };
  }
  function c411MinMonths(vals) {
    var out = null;
    var i;
    for (i = 0; i < vals.length; i++) {
      if (vals[i] == null || vals[i] === '' || isNaN(Number(vals[i]))) continue;
      if (out == null || Number(vals[i]) < out) out = Number(vals[i]);
    }
    return out;
  }
  function nanp10(v) {
    var d = String(v == null ? '' : v).replace(/\D/g, '');
    if (d.length === 11 && d.charAt(0) === '1') d = d.slice(1);
    if (d.length > 10) d = d.slice(-10);
    return d.length === 10 ? d : '';
  }
  function c411MainPhone(html) {
    var src = String(html || '');
    var i = src.search(/BUSINESS\s+ADDRESS/i);
    if (i < 0) return { c411Phone: '', c411Phone10: '' };
    var slice = src.slice(i, i + 1400);
    var m = slice.match(/<strong[^>]*>\s*PHONE\s*<\/strong>\s*([^<\n]+)/i);
    var raw = m ? String(m[1] || '').replace(/\s+/g, ' ').trim() : '';
    if (!raw) {
      var pm = stripHtml(slice).match(/PHONE\s*(\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4})/i);
      raw = pm ? pm[1].replace(/\s+/g, ' ').trim() : '';
    }
    var ten = nanp10(raw);
    if (!ten) return { c411Phone: '', c411Phone10: '' };
    return { c411Phone: raw, c411Phone10: ten };
  }
  function c411AuthAge(html, plain, maintained) {
    var started = c411Started(html, plain);
    var diff = c411ContactDiff(c411ContactSnaps(html));
    var maintMonths = maintained ? maintained.months : null;
    var recent90dChange = !/NO RECENT CONTACT CHANGES/i.test(plain) && /RECENT CONTACT CHANGES/i.test(plain);
    var nameMonths = diff.nameChange ? diff.nameChange.monthsAgo : null;
    // Pill age is DOT start or the latest rename. Maintained months are only a fallback.
    var lifeMonths = c411MinMonths([started.startedMonths, nameMonths]);
    var effectiveMonths = lifeMonths != null ? lifeMonths : maintMonths;
    var majorChange5y = !!(
      (nameMonths != null && nameMonths <= 60) ||
      (started.startedMonths != null && maintMonths != null && maintMonths - started.startedMonths >= 12 && started.startedMonths <= 60) ||
      recent90dChange
    );
    return {
      startedDate: started.startedDate,
      startedMonths: started.startedMonths,
      nameChange: diff.nameChange,
      addrChanges: diff.addrChanges,
      phoneChanges: diff.phoneChanges,
      recent90dChange: recent90dChange,
      effectiveMonths: effectiveMonths,
      majorChange5y: majorChange5y
    };
  }
  function authAgeTip(fg) {
    var parts = [];
    var ch = fg && fg.nameChange;
    if (ch && ch.date) parts.push('Renamed ' + authDateShort(ch.date) + ': ' + ch.fromName + ' -> ' + ch.toName);
    if (fg && fg.startedDate) parts.push('DOT started ' + authDateShort(fg.startedDate));
    if (fg && fg.authSince) {
      var age = authAgeShort(fg.authMonths);
      parts.push('MC active since ' + authDateShort(fg.authSince) + (age ? ' (' + age + ')' : ''));
    }
    if (fg && ((fg.addrChanges || 0) > 0 || (fg.phoneChanges || 0) > 0)) {
      parts.push('Authority changes: ' + (fg.addrChanges || 0) + ' addr, ' + (fg.phoneChanges || 0) + ' phone');
    }
    var dirty = !!(fg && (fg.majorChange5y || fg.nameChange || fg.addrChanges || fg.phoneChanges));
    if (!dirty) {
      if (fg && fg.authSince) parts.push('Auth since ' + authSincePretty(fg.authSince));
      parts.push('No major changes in 5+ yrs');
    }
    return parts.join(' · ') || 'Carrier411 operating authority is active';
  }
  function parseC411Page(html) {
    if (String(html || '').indexOf(C411_LOGGED_OUT_MARK) === 0) return { ok: false, login: true, hasFg: false };
    var plain = stripHtml(html);
    var hasUsdot = /USDOT\s+\d+/i.test(plain);
    var loggedOut = /type=["']password["']/i.test(html) && !hasUsdot;
    if (
      loggedOut ||
      (/unauthorized=1/i.test(html) && !hasUsdot) ||
      (/please log in/i.test(plain) && !hasUsdot) ||
      (/member login/i.test(plain) && !hasUsdot && /type=["']password["']/i.test(html))
    ) {
      return { ok: false, login: true, hasFg: false };
    }

    var idx = html.toLowerCase().indexOf('reported items');
    var section = idx >= 0 ? html.slice(idx, idx + 3500) : '';
    var dates = [];
    var dateRe = /\b((?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\.?\s+\d{1,2},\s+\d{4})\b/gi;
    var dm;
    while ((dm = dateRe.exec(section))) dates.push(dm[1]);
    var items = fgItemsFromPlain(plain);
    if (!items.length && dates.length) {
      var tm0 = section.match(/REPORTED ITEMS<\/strong><\/span>\s*(?:<br[^>]*>\s*)+<span[^>]*>([^<]+)/i);
      var rawType = tm0 ? tm0[1].replace(/\s+/g, ' ').trim() : '';
      if (rawType) items.push({ date: dates[0] || '', type: rawType });
    }

    var type = items.length ? items[0].type : null;
    if (!type) {
      var tm = section.match(/REPORTED ITEMS<\/strong><\/span>\s*(?:<br[^>]*>\s*)+<span[^>]*>([^<]+)/i);
      if (tm) type = tm[1].replace(/\s+/g, ' ').trim();
      if (!type) {
        var tm2 = plain.match(/REPORTED ITEMS\s+([A-Z][A-Z0-9 \/,\-]{4,80})/);
        if (tm2) type = tm2[1].trim();
      }
    }

    var countM = plain.match(/(\d+)\s+FreightGuard Reports?\s+was submitted/i);
    var count = dates.length;
    if (countM) count = Number(countM[1]);
    var hasFg = idx >= 0 || (countM && count > 0);

    var maintained = c411MaintSinceFallback(html, plain, c411Maintained(html, plain));
    var age = c411AuthAge(html, plain, maintained);
    var mainPhone = c411MainPhone(html);
    var authority = null;
    var authSlice = '';
    var ai = plain.search(/Operating Authority/i);
    if (ai >= 0) authSlice = plain.slice(ai, ai + 900);
    else authSlice = plain;
    if (
      /(COMMON|CONTRACT)[\s\S]{0,120}\bACTIVE\b/i.test(authSlice) ||
      /Authority[^\n]{0,40}\bACTIVE\b/i.test(authSlice)
    ) {
      authority = 'active';
    } else if (/Pending Revocation/i.test(authSlice)) {
      authority = 'inactive';
    } else if (
      /(COMMON|CONTRACT)[\s\S]{0,120}\b(INACTIVE|NONE|REVOKED)\b/i.test(authSlice) ||
      /NOT AUTHORIZED|\bINACTIVE\b/i.test(authSlice)
    ) {
      authority = 'inactive';
    }

    var cov = parseC411Coverage(plain);

    var rating = null;
    var rm =
      plain.match(/Safety Rating[:\s]*\n+\s*(SATISFACTORY|CONDITIONAL|UNSATISFACTORY|NONE|NOT RATED)/i) ||
      html.match(/Safety Rating[\s\S]{0,180}?(SATISFACTORY|CONDITIONAL|UNSATISFACTORY|NONE|NOT RATED)/i) ||
      plain.match(/CURRENT CARRIER SAFETY RATING[:\s]*(SATISFACTORY|CONDITIONAL|UNSATISFACTORY)/i);
    if (rm) rating = rm[1];

    var shown = fgShownItems(items);
    return {
      ok: true,
      login: false,
      hasFg: !!hasFg,
      date: (shown[0] && shown[0].date) || dates[0] || null,
      type: (shown[0] && shown[0].type) || type,
      items: shown,
      count: count || (hasFg ? 1 : 0),
      authority: authority,
      authMonths: maintained ? maintained.months : null,
      authKind: maintained ? maintained.kind : '',
      authSince: maintained ? maintained.since : '',
      startedDate: age.startedDate,
      startedMonths: age.startedMonths,
      nameChange: age.nameChange,
      addrChanges: age.addrChanges,
      phoneChanges: age.phoneChanges,
      recent90dChange: age.recent90dChange,
      effectiveMonths: age.effectiveMonths,
      majorChange5y: age.majorChange5y,
      c411Phone: mainPhone.c411Phone,
      c411Phone10: mainPhone.c411Phone10,
      cargoAmt: cov.cargoAmt,
      bipdAmt: cov.bipdAmt,
      rating: rating,
      name: pickC411Name(html, plain) || null,
      related: /RELATED COMPANIES DETECTED/i.test(plain),
      loss: /UNJUSTIFIED LOSS OF FREIGHT/i.test(plain),
      dot: (function () {
        var dm = plain.match(/USDOT\s+(\d+)/i);
        return dm ? dm[1] : '';
      })()
    };
  }

  var c411Inflight = {};
  var c411Clicked = {};
  var c411Waiters = {};
  function markC411Clicked(mc) {
    if (!mc) return;
    c411Clicked[mc] = Date.now();
  }
  function applyC411ToMc(mc, fg) {
    if (!mc) return;
    if (mcStore && mcStore[mc]) {
      var cur = mcStore[mc].fg;
      if (!(cur && !cur.login && !cur.error && fg && (fg.login || fg.error))) {
        mcStore[mc].fg = fg;
      }
      try {
        notifyMc(mc);
      } catch (e0) {}
    }
  }
  var c411PaintTimer = 0;
  var c411PaintSince = 0;
  var c411PaintRaw = null;
  var C411_PAINT_WATCH_MAX_MS = 60000;
  // Fallback for a missed cross-tab update while a Carrier411 chip says "Loading". It used to keep
  // going while any grey pill was shown, and "Login" and "Retry" are grey too, so a signed-out
  // Carrier411 kept every open Gmail tab reloading the cache and repainting every 600 ms, forever.
  function armC411PaintWatch() {
    if (document.hidden || isPaused()) return;
    c411PaintSince = Date.now();
    if (c411PaintTimer) return;
    c411PaintTimer = setInterval(function () {
      if (
        document.hidden ||
        isPaused() ||
        Date.now() - c411PaintSince > C411_PAINT_WATCH_MAX_MS ||
        !document.querySelector('.hwy-c411-hit [data-ss-c411-loading]')
      ) {
        clearInterval(c411PaintTimer);
        c411PaintTimer = 0;
        c411PaintRaw = null;
        return;
      }
      var raw = null;
      try {
        raw = GM_getValue(C411_CACHE_KEY, '{}');
      } catch (eRaw) {}
      if (raw === c411PaintRaw) return;
      c411PaintRaw = raw;
      if (!c411CacheDirty) c411CacheMem = null;
      refreshC411WrapsFromCache();
      if (typeof schedulePaintBar === 'function') schedulePaintBar();
    }, 600);
  }
  function refreshC411WrapsFromCache() {
    if (!/mail\.google|inbox\.google/i.test(location.hostname)) return;
    var host = openThreadRoot();
    if (!host) return;
    var seen = {};
    function take(mc) {
      if (!mc || seen[mc]) return;
      seen[mc] = true;
      var hit = getC411Cached(mc);
      if (!hit) return;
      var cur = mcStore[mc] && mcStore[mc].fg;
      // Same result we already show: no repaint (this ran for every MC on every cache write).
      if (cur && (cur === hit || (!cur.login && !cur.error && cur.ts && cur.ts === hit.ts))) return;
      applyC411ToMc(mc, hit);
    }
    var wraps = host.querySelectorAll('.hwy-mc-wrap');
    var cards = host.querySelectorAll('.ss-intel-card[data-ss-mc]');
    var i;
    for (i = 0; i < wraps.length; i++) take(wraps[i].getAttribute('data-hwy-mc'));
    for (i = 0; i < cards.length; i++) take(cards[i].getAttribute('data-ss-mc'));
  }
  function retryClickedC411() {
    if (!/mail\.google|inbox\.google/i.test(location.hostname)) return;
    var now = Date.now();
    var mcs = Object.keys(c411Clicked);
    var n = 0;
    mcs.forEach(function (mc) {
      if (now - c411Clicked[mc] > 15 * 60 * 1000) {
        delete c411Clicked[mc];
        return;
      }
      if (n >= 8) return;
      var hit = getC411Cached(mc);
      if (hit && !hit.login && !hit.error) {
        applyC411ToMc(mc, hit);
        delete c411Clicked[mc];
        return;
      }
      n += 1;
      if (mcStore[mc]) {
        mcStore[mc].fg = null;
        try {
          notifyMc(mc);
        } catch (eLoad) {}
      }
      lookupC411(mc, true).then(function (fg) {
        applyC411ToMc(mc, fg || { error: true });
        if (fg && !fg.login && !fg.error) delete c411Clicked[mc];
      });
    });
  }
  if (typeof GM_addValueChangeListener === 'function') {
    var c411RefreshSoon = 0;
    GM_addValueChangeListener(C411_COOL_KEY, function () {
      c411CoolUntilMem = null;
    });
    GM_addValueChangeListener(ORG_MC_NEED_KEY, function () {
      orgMcNeedMem = null;
    });
    GM_addValueChangeListener(C411_CACHE_KEY, function () {
      try {
        if (!c411CacheDirty) c411CacheMem = null;
        notifyC411Waiters();
        if (document.hidden || c411RefreshSoon) return;
        // Several tabs often write within a few ms; one repaint pass covers them all.
        c411RefreshSoon = setTimeout(function () {
          c411RefreshSoon = 0;
          try {
            if (!document.hidden && !isPaused()) refreshC411WrapsFromCache();
          } catch (e1) {}
        }, 150);
      } catch (e) {}
    });
    GM_addValueChangeListener(C411_CLAIM_KEY, function () {
      try {
        c411ClaimMem = null;
        notifyC411Waiters();
      } catch (e) {}
    });
    GM_addValueChangeListener(CACHE_KEY, function () {
      // Keep our unsaved results; persistCaches merges them with the other tab's copy.
      if (!hwyCacheDirty) hwyCacheMem = null;
      adoptCachedHwySoon();
    });
    function sessionEventCurrent(key, newV, remote) {
      if (remote === false) return false;
      try {
        return String(GM_getValue(key, '')) === String(newV);
      } catch (e) {
        return true;
      }
    }
    GM_addValueChangeListener(SESSION_C411_KEY, function (name, oldV, newV, remote) {
      if (!sessionEventCurrent(SESSION_C411_KEY, newV, remote)) return;
      if (newV === '1') setSessionC411(true, true);
      else if (newV === '0') setSessionC411(false, true);
    });
    GM_addValueChangeListener(SESSION_HWY_KEY, function (name, oldV, newV, remote) {
      if (!sessionEventCurrent(SESSION_HWY_KEY, newV, remote)) return;
      if (newV === '1') setSessionHwy(true, true);
      else if (newV === '0') setSessionHwy(false, true);
    });
    // Another tab saw a real Carrier411 page again: refresh this tab's Retry chips once (or when shown).
    GM_addValueChangeListener('ss_c411_backoff', function (name, oldV, newV, remote) {
      if (remote === false) return;
      var was = null;
      var now = null;
      try {
        was = JSON.parse(oldV || 'null');
        now = JSON.parse(newV || 'null');
      } catch (e) {
        return;
      }
      if (!was || !(was.until || was.n) || !now || now.until || now.n) return;
      if (sessionC411 !== false) refreshOpenC411AfterLogin();
    });
    function closeCalloutIf(isSetup) {
      var co = document.getElementById('ss-ss-callout');
      if (!co) return;
      if (!!co.querySelector('.ss-co-field') !== isSetup) return;
      try {
        hideSsCallout();
      } catch (e) {}
    }
    GM_addValueChangeListener(ORG_MC_KEY, function (name, oldV, newV) {
      ignoreListMem = null;
      var newList = parseMcList(newV || '');
      var oldList = parseMcList(oldV || '');
      if (newList.length) closeCalloutIf(true);
      try {
        syncMcBadge();
      } catch (e) {}
      var k;
      for (k = 0; k < newList.length; k++) dropOrgMcWraps(newList[k]);
      var removed = false;
      for (k = 0; k < oldList.length; k++) if (newList.indexOf(oldList[k]) < 0) removed = true;
      if (removed) rescanAfterIgnoreChange();
      try {
        refreshIgnoreListUi();
      } catch (eL) {}
    });
    GM_addValueChangeListener('ss_org_mc_snooze', function () {
      closeCalloutIf(true);
    });
    GM_addValueChangeListener(NOTES_VER_KEY, function (name, oldV, newV) {
      if (newV === SCRIPT_VERSION) {
        window.__ssNotesAck = SCRIPT_VERSION;
        closeCalloutIf(false);
      }
    });
    GM_addValueChangeListener(SETTINGS_KEY, function () {
      var wasPausedHere = !!(settingsMem && settingsMem.paused);
      var hadMem = !!settingsMem;
      settingsMem = null;
      try {
        if (hadMem && wasPausedHere !== isPaused() && typeof applyPausedState === 'function') applyPausedState();
      } catch (ePause) {}
      try {
        if (!document.hidden && typeof applyUiMode === 'function') applyUiMode();
      } catch (e) {}
      try {
        var ae = document.activeElement;
        if (
          ae &&
          ae.classList &&
          (ae.classList.contains('ss-set-num') ||
            ae.classList.contains('ss-set-range') ||
            ae.classList.contains('ss-org-mc'))
        ) {
          return;
        }
        if (typeof refreshPanel === 'function') refreshPanel();
      } catch (e2) {}
    });
  }
  var c411ClaimMem = null;
  // Upper bounds so a stuck Carrier411 request can never hold the cross-tab claim or keep
  // other tabs waiting forever. The request itself times out after 15 s and a claim with no
  // heartbeat for 20 s already counts as expired (c411ClaimLive).
  var C411_WAIT_MAX_MS = 40000;
  var C411_HEARTBEAT_MAX_MS = 45000;
  var C411_FETCH_MAX_MS = 30000;
  var c411OwnerId = 'o' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  var c411Heartbeats = {};
  function readC411Claims() {
    if (c411ClaimMem && typeof c411ClaimMem === 'object') return c411ClaimMem;
    try {
      var parsed = JSON.parse(GM_getValue(C411_CLAIM_KEY, '{}') || '{}');
      c411ClaimMem = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (e) {
      c411ClaimMem = {};
    }
    return c411ClaimMem;
  }
  function writeC411Claims(obj) {
    c411ClaimMem = obj && typeof obj === 'object' ? obj : {};
    try {
      GM_setValue(C411_CLAIM_KEY, JSON.stringify(c411ClaimMem));
    } catch (e) {}
  }
  function claimFor(mc) {
    mc = normMc(mc);
    if (!mc) return null;
    var all = readC411Claims();
    return all[mc] || null;
  }
  function writeOwnClaim(mc) {
    mc = normMc(mc);
    if (!mc) return false;
    var all = readC411Claims();
    var cur = all[mc];
    if (cur && cur.owner !== c411OwnerId && c411ClaimLive(cur, Date.now())) return false;
    all[mc] = { owner: c411OwnerId, mc: mc, t: Date.now() };
    writeC411Claims(all);
    return true;
  }
  function touchOwnClaim(mc) {
    mc = normMc(mc);
    if (!mc) return;
    var all = readC411Claims();
    var cur = all[mc];
    if (!c411OwnsClaim(cur, c411OwnerId)) return;
    cur.t = Date.now();
    all[mc] = cur;
    writeC411Claims(all);
  }
  function clearOwnClaim(mc) {
    mc = normMc(mc);
    if (!mc) return;
    var all = readC411Claims();
    if (!c411ShouldClearClaim(all[mc], c411OwnerId)) return;
    delete all[mc];
    writeC411Claims(all);
  }
  function stopC411Heartbeat(mc) {
    mc = normMc(mc);
    if (!mc || !c411Heartbeats[mc]) return;
    clearInterval(c411Heartbeats[mc]);
    delete c411Heartbeats[mc];
  }
  function startC411Heartbeat(mc) {
    mc = normMc(mc);
    if (!mc) return;
    stopC411Heartbeat(mc);
    var beganAt = Date.now();
    c411Heartbeats[mc] = setInterval(function () {
      if (Date.now() - beganAt > C411_HEARTBEAT_MAX_MS) {
        stopC411Heartbeat(mc);
        return;
      }
      touchOwnClaim(mc);
    }, 5000);
  }
  function notifyC411Waiters(mc) {
    try {
      var keys = mc ? [normMc(mc)] : Object.keys(c411Waiters || {});
      keys.forEach(function (k) {
        if (!k) return;
        var list = (c411Waiters && c411Waiters[k]) || [];
        list.slice().forEach(function (fn) {
          try {
            fn();
          } catch (e) {}
        });
      });
    } catch (e2) {}
  }
  function waitForC411Settle(mc, since) {
    mc = normMc(mc);
    return new Promise(function (resolve) {
      var done = false;
      var waitStart = Date.now();
      function finish(out) {
        if (done) return;
        done = true;
        clearInterval(timer);
        var list = c411Waiters[mc] || [];
        c411Waiters[mc] = list.filter(function (fn) {
          return fn !== onWake;
        });
        resolve(out);
      }
      function look() {
        try {
          var hit = getC411Cached(mc);
          if (c411ResultCoversClaim(hit, since)) {
            finish({ kind: 'result', hit: hit });
            return;
          }
          if (!c411ClaimLive(claimFor(mc), Date.now())) {
            finish({ kind: 'dead' });
            return;
          }
          if (Date.now() - waitStart >= C411_WAIT_MAX_MS) finish({ kind: 'timeout' });
        } catch (e) {
          finish({ kind: 'dead' });
        }
      }
      function onWake() {
        look();
      }
      if (!c411Waiters[mc]) c411Waiters[mc] = [];
      c411Waiters[mc].push(onWake);
      // Cross-tab changes wake this right away (notifyC411Waiters); the poll is only a fallback.
      var timer = setInterval(look, 1000);
      look();
    });
  }
  function gmGetHtml(url, hooks) {
    hooks = hooks || {};
    return new Promise(function (resolve, reject) {
      var settled = false;
      GM_xmlhttpRequest({
        method: 'GET',
        url: url,
        anonymous: false,
        timeout: 15000,
        // cf_clearance is stored only for the carrier411.com site partition. A Gmail request omits it unless this is set, and Cloudflare then returns 403.
        cookiePartition: { topLevelSite: 'https://carrier411.com' },
        headers: { Accept: 'text/html' },
        onload: function (res) {
          var html = String(res.responseText || '');
          if (c411LogoutEvidence(res, html)) html = C411_LOGGED_OUT_MARK + html;
          if (settled) {
            try {
              if (typeof hooks.onLate === 'function') hooks.onLate(html, res);
            } catch (eLate) {}
            return;
          }
          settled = true;
          if (res.status === 429) {
            reject(new Error('429'));
            return;
          }
          if (res.status < 200 || res.status >= 300) {
            if (!isC411Challenge(html) && c411HtmlLoggedOut(html)) {
              resolve(html);
              return;
            }
            reject(new Error('HTTP ' + res.status));
            return;
          }
          resolve(html);
        },
        onerror: function () {
          if (settled) return;
          settled = true;
          reject(new Error('network'));
        },
        ontimeout: function () {
          if (settled) return;
          settled = true;
          reject(new Error('timeout'));
        },
        onabort: function () {
          if (settled) return;
          settled = true;
          reject(new Error('abort'));
        }
      });
    });
  }
  function parseC411HtmlToFg(html) {
    return parseC411Page(html);
  }
  function isC411Challenge(html) {
    var t = String(html || '');
    return /Just a moment/i.test(t) || /challenges\.cloudflare\.com/i.test(t);
  }
  function c411FailureRecord(err) {
    var msg = String((err && err.message) || err || '');
    if (httpAuthFail(err) && sessionC411 === false) return { ok: false, hasFg: false, login: true };
    var failed = { ok: false, hasFg: false, error: true };
    if (msg === '429') failed.slow = true;
    if (msg.indexOf('HTTP') === 0) failed.challenge = msg === 'HTTP 403';
    return failed;
  }
  function storeC411Incoming(mc, incoming, startedAt) {
    mc = normMc(mc);
    if (!mc || !incoming) return;
    if (incoming.login) setSessionC411(false);
    else if (c411IsRealPage(incoming)) {
      setSessionC411(true);
      clearC411Backoff();
      c411CoolLifted();
    }
    setC411Cached(mc, incoming, startedAt);
  }
  function acceptLateC411Html(mc, html, startedAt) {
    try {
      if (!html || isC411Challenge(html)) return;
      var parsed = parseC411HtmlToFg(html);
      if (!c411IsRealPage(parsed)) return;
      storeC411Incoming(mc, parsed, startedAt);
      clearOwnClaim(mc);
    } catch (e) {}
  }
  function fetchC411Direct(mc, startedAt) {
    mc = normMc(mc);
    var url = C411_URL + encodeURIComponent(docketFromMc(mc));
    function settle(incoming) {
      storeC411Incoming(mc, incoming, startedAt);
      stopC411Heartbeat(mc);
      clearOwnClaim(mc);
      return getC411Cached(mc) || incoming;
    }
    return gmGetHtml(url, {
      onLate: function (html) {
        acceptLateC411Html(mc, html, startedAt);
      }
    }).then(
      function (html) {
        if (isC411Challenge(html)) return settle({ ok: false, hasFg: false, error: true, challenge: true });
        var parsed = parseC411HtmlToFg(html);
        if (!parsed || typeof parsed !== 'object') return settle({ ok: false, hasFg: false, error: true });
        return settle(parsed);
      },
      function (err) {
        return settle(c411FailureRecord(err));
      }
    );
  }
  // Shared Carrier411 back-off. A Cloudflare "Just a moment" (HTTP 403) or a 429 in any tab pauses
  // Carrier411 lookups in every tab: 30 s, then 1, 2, 4, 5 min if it keeps happening. A real
  // Carrier411 page, signing in, or coming back to a tab ends it.
  var C411_BACKOFF_KEY = 'ss_c411_backoff';
  function c411BackoffState() {
    try {
      var o = JSON.parse(GM_getValue(C411_BACKOFF_KEY, 'null') || 'null');
      return o && typeof o === 'object' ? o : null;
    } catch (e) {
      return null;
    }
  }
  function c411BackedOff() {
    var o = c411BackoffState();
    return !!(o && o.until && Date.now() < o.until);
  }
  function noteC411Blocked() {
    var now = Date.now();
    var o = c411BackoffState();
    if (o && o.until && now < o.until) return;
    var n = o && o.n && now - (o.at || 0) < 15 * 60 * 1000 ? Math.min(o.n + 1, 5) : 1;
    var wait = Math.min(30000 * Math.pow(2, n - 1), 5 * 60 * 1000);
    try {
      GM_setValue(C411_BACKOFF_KEY, JSON.stringify({ until: now + wait, n: n, at: now }));
    } catch (e) {}
  }
  function clearC411Backoff() {
    var o = c411BackoffState();
    if (!o || (!o.until && !o.n)) return;
    try {
      GM_setValue(C411_BACKOFF_KEY, JSON.stringify({ until: 0, n: 0, at: Date.now() }));
    } catch (e) {}
    // Carrier411 answered with a real page again: redo the chips that said Retry, once.
    setTimeout(function () {
      if (sessionC411 !== false) refreshOpenC411AfterLogin();
    }, 0);
  }
  // After a back-off ends, look the open thread's unfinished Carrier411 chips up once more.
  var c411BackoffTimer = 0;
  function retryAfterC411Backoff() {
    if (c411BackoffTimer) return;
    var o = c411BackoffState();
    var wait = o && o.until ? Math.max(1000, o.until - Date.now()) : 30000;
    c411BackoffTimer = setTimeout(function () {
      c411BackoffTimer = 0;
      if (isPaused() || sessionC411 === false) return;
      if (c411BackedOff()) {
        retryAfterC411Backoff();
        return;
      }
      if (document.hidden) {
        c411LoginRefreshPending = true;
        return;
      }
      if (c411Cooling()) {
        probeC411Session();
        c411BackoffTimer = setTimeout(function () {
          c411BackoffTimer = 0;
          retryAfterC411Backoff();
        }, 95 * 1000);
        return;
      }
      refreshOpenC411AfterLogin();
    }, wait + Math.floor(Math.random() * 1500));
  }
  // A real Carrier411 page came back: end the cool-down and redo the open thread's chips once.
  function c411CoolLifted() {
    if (!c411Cooling()) return;
    clearC411Cool();
    setTimeout(function () {
      if (sessionC411 !== false && !document.hidden) refreshOpenC411AfterLogin();
    }, 0);
  }
  // Per tab, per MC: a lookup that failed (network, timeout, 5xx) waits 20 s, then 40 s ... up to
  // 5 min before the same tab tries that MC again by itself. Clicking the chip still retries.
  var c411FailAt = {};
  var hwyFailAt = {};
  function noteFail(map, mc, maxMs) {
    var prev = map[mc];
    var wait = prev ? Math.min(prev.wait * 2, maxMs) : 20000;
    map[mc] = { t: Date.now(), wait: wait };
  }
  function failFresh(map, mc) {
    var f = map[mc];
    return !!(f && Date.now() - f.t < f.wait);
  }
  var c411Active = 0;
  var c411Wait = [];
  function pumpC411() {
    if (c411Active < 2 && c411Wait.length) c411Wait.shift()();
  }
  function lookupC411(mc, force) {
    mc = normMc(mc);
    if (!mc) return Promise.resolve({ ok: false, hasFg: false, error: true });
    if (c411Inflight[mc]) return c411Inflight[mc];
    if (!force) {
      var cached = getC411Cached(mc);
      if (cached) return Promise.resolve(cached);
      // Signed out (known from any tab): show Login right away; no request per MC per tab.
      if (sessionC411 === false) return Promise.resolve({ ok: false, hasFg: false, login: true });
      if (c411BackedOff() || c411Cooling()) {
        retryAfterC411Backoff();
        return Promise.resolve({ ok: false, hasFg: false, error: true, challenge: true });
      }
      if (failFresh(c411FailAt, mc)) return Promise.resolve({ ok: false, hasFg: false, error: true });
    }
    var slot = {};
    slot.p = new Promise(function (resolve) {
      var finished = false;
      var owned = false;
      function finish(fg) {
        if (finished) return;
        finished = true;
        if (owned) {
          // Every way out of an owned fetch ends here, so the heartbeat and claim always stop.
          stopC411Heartbeat(mc);
          clearOwnClaim(mc);
        }
        if (c411Inflight[mc] === slot.p) delete c411Inflight[mc];
        var out = fg || { ok: false, hasFg: false, error: true };
        if (out.error && !out.login) {
          if (out.challenge || out.slow) {
            noteC411Blocked();
            noteC411Cool();
            retryAfterC411Backoff();
          } else noteFail(c411FailAt, mc, 5 * 60 * 1000);
        } else if (!out.login) {
          delete c411FailAt[mc];
        }
        resolve(out);
        pumpC411();
      }
      function startOwnedFetch(takeOver) {
        if (finished) return;
        if (c411Active >= 2) {
          c411Wait.push(function () {
            startOwnedFetch(takeOver);
          });
          return;
        }
        if (takeOver) {
          // The other tab's claim outlived the max wait, so treat it as expired and take it.
          var allClaims = readC411Claims();
          allClaims[mc] = { owner: c411OwnerId, mc: mc, t: Date.now() };
          writeC411Claims(allClaims);
        } else if (!writeOwnClaim(mc)) {
          decide(true);
          return;
        }
        owned = true;
        startC411Heartbeat(mc);
        c411Active += 1;
        var released = false;
        function release() {
          if (released) return;
          released = true;
          c411Active -= 1;
          if (c411Active < 0) c411Active = 0;
        }
        var watchdog = setTimeout(function () {
          release();
          finish(getC411Cached(mc) || c411FailureRecord(new Error('stuck')));
        }, C411_FETCH_MAX_MS);
        var startedAt = Date.now();
        var job;
        try {
          job = fetchC411Direct(mc, startedAt);
        } catch (eStart) {
          job = Promise.reject(eStart);
        }
        Promise.resolve(job)
          .then(function (fg) {
            clearTimeout(watchdog);
            release();
            finish(fg);
          })
          .catch(function () {
            clearTimeout(watchdog);
            release();
            finish(getC411Cached(mc) || { ok: false, hasFg: false, error: true });
          });
      }
      function afterWait(out) {
        if (finished) return;
        if (out && out.kind === 'result' && out.hit) {
          finish(out.hit);
          return;
        }
        var hit = getC411Cached(mc);
        if (hit && !force) {
          finish(hit);
          return;
        }
        if (!force) {
          // The tab that held the claim just failed or found Carrier411 signed out. Use that
          // instead of every waiting tab asking Carrier411 again.
          if (sessionC411 === false) {
            finish({ ok: false, hasFg: false, login: true });
            return;
          }
          if (c411BackedOff()) {
            finish({ ok: false, hasFg: false, error: true, challenge: true });
            return;
          }
          var rec = readC411Cache()[mc];
          if (rec && (rec.error || rec.login) && rec.ts && Date.now() - rec.ts < 20000) {
            finish({ ok: false, hasFg: false, error: !!rec.error, login: !!rec.login });
            return;
          }
        }
        startOwnedFetch(!!(out && out.kind === 'timeout'));
      }
      function decide(delayedAlready) {
        if (finished) return;
        if (!force) {
          var cachedHit = getC411Cached(mc);
          if (cachedHit) {
            finish(cachedHit);
            return;
          }
        }
        var claim = claimFor(mc);
        if (c411ShouldWaitForClaim(claim, Date.now(), c411OwnerId)) {
          waitForC411Settle(mc, claim.t).then(afterWait, function () {
            afterWait({ kind: 'dead' });
          });
          return;
        }
        if (!delayedAlready) {
          var focused = true;
          try {
            focused = document.hasFocus();
          } catch (eFocus) {}
          if (!focused) {
            setTimeout(function () {
              decide(true);
            }, c411OtherWindowDelay(Math.random()));
            return;
          }
        }
        startOwnedFetch();
      }
      decide(false);
    });
    c411Inflight[mc] = slot.p;
    return slot.p;
  }

  function startC411PageHint() {
    function readC411PageSession() {
      try {
        var html = document.documentElement.innerHTML || '';
        if (isC411Challenge(html)) return;
        if (c411HtmlLoggedOut(html)) {
          setSessionC411(false);
          return;
        }
        if (c411HtmlLooksLoggedIn(html)) setSessionC411(true);
        var m = String(location.search || '').match(/docket=MC0*(\d+)/i);
        if (!m) return;
        var liveMc = String(Number(m[1]));
        var live = parseC411HtmlToFg(html);
        if (live.login) return;
        setC411Cached(liveMc, live);
      } catch (e) {}
    }
    readC411PageSession();
    window.addEventListener('pageshow', readC411PageSession);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) readC411PageSession();
    });
  }
  function startHwyPageHint() {
    // Highway's broker site changes pages without reloading (signing in included), so watch the
    // address and ask the API, which answers 401 when signed out.
    var lastHref = '';
    function readHwyPageSession(force) {
      var href = String(location.href || '');
      if (document.hidden || (!force && href === lastHref)) return;
      lastHref = href;
      probeHwySession();
    }
    readHwyPageSession(true);
    setInterval(readHwyPageSession, 2500);
    window.addEventListener('pageshow', function () {
      readHwyPageSession(true);
    });
    document.addEventListener('visibilitychange', function () {
      readHwyPageSession(true);
    });
  }

  function carriersFrom(data) {
    if (Array.isArray(data)) return data;
    if (!data || typeof data !== 'object') return [];
    return data.carriers || data.results || data.data || data.items || [];
  }

  function hasMc(carrier, mc) {
    var ids = carrier.identifiers || [];
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      if (String(id.is_type || id.type || '').toUpperCase() !== 'MC') continue;
      var v = normMc(id.value_non_padded || id.value || '');
      if (v && v === mc) return true;
    }
    return false;
  }
  // Every MC number Highway lists for a carrier (some carriers have more than one).
  function mcsFromCarrier(obj) {
    var ids = [].concat((obj && obj.identifiers) || [], (obj && obj.carrier && obj.carrier.identifiers) || []);
    var out = [];
    ids.forEach(function (id) {
      if (!id || String(id.is_type || id.type || '').toUpperCase() !== 'MC') return;
      var v = normMc(id.value_non_padded || id.value || '');
      if (v && out.indexOf(v) < 0) out.push(v);
    });
    return out;
  }
  function dotFromIds(ids) {
    if (!Array.isArray(ids)) return '';
    var i;
    for (i = 0; i < ids.length; i++) {
      var id = ids[i];
      if (!id) continue;
      var t = String(id.is_type || id.type || '').toUpperCase();
      if (t !== 'DOT' && t !== 'USDOT') continue;
      var v = digits(id.value || id.value_non_padded || '');
      if (v) return v;
    }
    return '';
  }
  function pickDot(obj) {
    var direct =
      dotFromIds(obj && obj.identifiers) ||
      dotFromIds(obj && obj.carrier && obj.carrier.identifiers);
    if (direct) return direct;
    var found = '';
    jsonWalk(obj, function (node) {
      if (found || !node || !Array.isArray(node.identifiers)) return;
      found = dotFromIds(node.identifiers);
    }, 0);
    return found;
  }

  function jsonWalk(obj, fn, depth) {
    if (!obj || typeof obj !== 'object' || depth > 8) return;
    fn(obj);
    if (Array.isArray(obj)) {
      var i;
      for (i = 0; i < obj.length && i < 40; i++) jsonWalk(obj[i], fn, (depth || 0) + 1);
      return;
    }
    Object.keys(obj).forEach(function (k) {
      jsonWalk(obj[k], fn, (depth || 0) + 1);
    });
  }

  // Why Highway says Partial / Fail: rules that did not pass, from rules_assessment.classifications.
  var HWY_RULE_LABELS = {
    authority_age_requirement: 'Authority age requirement not met',
    dot_age_requirement: 'DOT age requirement not met',
    has_carb_truck_bus: 'CARB truck and bus requirement not met',
    has_dot_number: 'No DOT number',
    has_mc_number: 'No MC number',
    has_no_published_identity_alerts: 'Identity alerts published',
    has_verified_manually_entered_identifier: 'Identifier not verified',
    has_verified_physical_location_activity: 'Physical location activity not verified',
    motus_active_intrastate_only_carrier: 'Intrastate-only carrier',
    motus_authorized_for_property_excluding_broker: 'Not authorized for property',
    motus_dot_status_active: 'DOT status not active',
    multi_currency_bipd_requirement: 'Auto liability insurance requirement not met',
    multi_currency_cargo_requirement: 'Cargo insurance requirement not met',
    multi_currency_trailer_interchange_requirement: 'Trailer interchange insurance requirement not met',
    new_jersey_auto_plus_umbrella_or_excess_liability: 'New Jersey liability requirement not met',
    no_active_oos_orders: 'Active out-of-service order',
    no_open_or_sold_ownership_attestation: 'Ownership attestation open',
    safety_rating_satisfactory_or_unrated: 'Safety rating not satisfactory'
  };
  function hwyRuleLabel(key) {
    if (HWY_RULE_LABELS[key]) return HWY_RULE_LABELS[key];
    var t = String(key || '').replace(/_/g, ' ').trim();
    return t ? t.charAt(0).toUpperCase() + t.slice(1) + ' not met' : '';
  }
  function pickPartialReasons(obj) {
    var ra = (obj && obj.rules_assessment) || (obj && obj.carrier && obj.carrier.rules_assessment) || null;
    if (!ra || !ra.classifications || typeof ra.classifications !== 'object') return null;
    var cls = Array.isArray(ra.classifications) ? ra.classifications : Object.keys(ra.classifications).map(function (k) {
      return ra.classifications[k];
    });
    var out = [];
    var multi = cls.length > 1;
    cls.forEach(function (cl) {
      if (!cl || !cl.rules) return;
      Object.keys(cl.rules).forEach(function (k) {
        var r = String((cl.rules[k] && cl.rules[k].result) || '').toLowerCase();
        if (!r || r === 'pass') return;
        var label = hwyRuleLabel(k) + (r === 'incomplete' ? ' (incomplete)' : '');
        var cname = cl.name || cl.classification || '';
        if (multi && cname) label = cname + ': ' + label;
        if (out.indexOf(label) < 0) out.push(label);
      });
    });
    return out.slice(0, 12);
  }
  function pickAssessment(obj) {
    var summary =
      (obj && obj.rules_assessment && obj.rules_assessment.summary) ||
      (obj && obj.carrier && obj.carrier.rules_assessment && obj.carrier.rules_assessment.summary) ||
      {};
    if (summary.overall_result) {
      var r = String(summary.overall_result).toLowerCase().replace(/[\s-]+/g, '_');
      if (r === 'fail') return 'Fail';
      if (r === 'pass') return 'Pass';
      if (r.indexOf('partial') >= 0) return 'Partial Pass';
      if (r.indexOf('incomplete') >= 0) return 'Incomplete';
    }
    var raw = '';
    try {
      raw = JSON.stringify(obj);
    } catch (e) {
      return null;
    }
    var m = raw.match(/"overall_result"\s*:\s*"([^"]+)"/i);
    if (m) {
      var o = m[1].toLowerCase().replace(/[\s-]+/g, '_');
      if (o === 'fail') return 'Fail';
      if (o === 'pass') return 'Pass';
      if (o.indexOf('partial') >= 0) return 'Partial Pass';
      if (o.indexOf('incomplete') >= 0) return 'Incomplete';
    }
    if (/partial[_\s-]*pass/i.test(raw)) return 'Partial Pass';
    return null;
  }

  function pickFleet(obj) {
    function fromEp(ep) {
      if (!ep || typeof ep !== 'object') return null;
      if (typeof ep.total_observed_power_units === 'number') return ep.total_observed_power_units;
      if (typeof ep.total_observed_power_units === 'string' && /^\d+$/.test(ep.total_observed_power_units)) {
        return Number(ep.total_observed_power_units);
      }
      return null;
    }
    var ep =
      obj.equipment_portfolio ||
      (obj.carrier && obj.carrier.equipment_portfolio) ||
      (obj.equipment && obj.equipment.summary) ||
      obj.equipment;
    var n = fromEp(ep);
    if (n != null) return n;
    var raw = '';
    try {
      raw = JSON.stringify(obj);
    } catch (e) {
      raw = '';
    }
    var m = raw.match(/"total_observed_power_units"\s*:\s*(\d+)/);
    if (m) return Number(m[1]);
    return null;
  }

  function asMoney(v) {
    if (typeof v === 'number' && isFinite(v) && v >= 0) return v;
    if (typeof v !== 'string') return null;
    var s = v.replace(/[$,\s]/g, '');
    if (!/^\d+(\.\d+)?$/.test(s)) return null;
    return Number(s);
  }

  function pickAlerts(obj) {
    var n = null;
    var types = [];
    jsonWalk(obj, function (node) {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node) && node === obj) return;
      if (Array.isArray(node.identity_alerts)) {
        n = node.identity_alerts.length;
        node.identity_alerts.forEach(function (a) {
          if (!a) return;
          types.push(String(a.type || a.kind || a.category || a.name || a.title || ''));
        });
      }
      if (typeof node.open_identity_alerts_count === 'number') {
        n = node.open_identity_alerts_count;
      }
      if (node.identity_alerts_summary && typeof node.identity_alerts_summary === 'object') {
        var c = node.identity_alerts_summary.open_count;
        if (typeof c !== 'number') c = node.identity_alerts_summary.count;
        if (typeof c === 'number') n = c;
      }
      if (node.has_identity_alerts === true && n == null) n = 1;
      if (Array.isArray(node.published_identity_alerts)) {
        n = node.published_identity_alerts.length;
        node.published_identity_alerts.forEach(function (a) {
          if (!a) return;
          types.push(String(a.type || a.is_type || a.kind || a.category || a.name || a.title || ''));
        });
      }
    });
    if (n == null) {
      var raw = '';
      try {
        raw = JSON.stringify(obj);
      } catch (e) {
        return null;
      }
      if (!/"identity_alerts"/i.test(raw)) return null;
      var inner = raw.match(/"identity_alerts"\s*:\s*(\[[^\]]*\])/i);
      if (inner) {
        try {
          var arr = JSON.parse(inner[1]);
          if (Array.isArray(arr)) n = arr.length;
        } catch (e2) {
          n = 0;
        }
      } else {
        n = 0;
      }
    }
    return { count: n, types: types };
  }

  function applyHwyExtras(result, obj) {
    if (!obj) return;
    var a = pickAlerts(obj);
    if (a && a.count != null) {
      result.alerts = a.count;
      result.alertTypes = a.types || [];
    }
    var mails = collectHwyEmails(obj);
    if (mails.length) {
      var have = result.emails || [];
      var i;
      for (i = 0; i < mails.length; i++) uniqEmail(have, mails[i]);
      result.emails = have;
    }
  }
  function connRecords(src) {
    if (Array.isArray(src)) return src;
    if (src && typeof src === 'object') {
      var keys = ['connections', 'data', 'results', 'items', 'records'];
      var i;
      for (i = 0; i < keys.length; i++) if (Array.isArray(src[keys[i]])) return src[keys[i]];
    }
    return null;
  }
  // When Highway recorded the connection: created_at, else the contract signing date.
  function connDateOf(c) {
    if (!c || typeof c !== 'object') return '';
    var v = c.created_at || c.connected_at || c.onboarded_at || '';
    if (!v && c.receiver && c.receiver.signed_contract && c.receiver.signed_contract.signed_at) v = c.receiver.signed_contract.signed_at;
    return typeof v === 'string' ? v : '';
  }
  function applyHwyConn(result, src) {
    var conn = null;
    var list = connRecords(src);
    if (list) {
      if (!list.length) {
        if (result.connStatus == null) result.connStatus = '';
        if (typeof result.connAt !== 'string') result.connAt = '';
        return;
      }
      conn = list[0];
    } else if (src && src.connection) {
      conn = src.connection;
    } else if (src && src.status && (src.carrier_id || src.issuer_id)) {
      conn = src;
    }
    if (!conn) return;
    result.connStatus = normConnStatus(conn.status);
    result.dnu =
      isDnuStatus(result.connStatus) ||
      conn.do_not_dispatch === true ||
      conn.do_not_use === true;
    if (conn.notes) result.dnuNote = String(conn.notes);
    if (conn.last_updated_by && conn.last_updated_by.full_name) result.dnuBy = nameCase(conn.last_updated_by.full_name);
    if (conn.notes_updated_at) result.dnuAt = String(conn.notes_updated_at);
    var at = connDateOf(conn);
    if (!at && list) {
      var li;
      for (li = 0; li < list.length && !at; li++) if (list[li] && connKind(list[li].status) === 'connected') at = connDateOf(list[li]);
    }
    if (at) result.connAt = at;
    else if (list && typeof result.connAt !== 'string') result.connAt = '';
  }
  // "4/17/26" in the user's local time, or '' when there is no usable date.
  function connDateText(iso) {
    if (!iso || typeof iso !== 'string') return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.getMonth() + 1 + '/' + d.getDate() + '/' + String(d.getFullYear()).slice(-2);
  }
  // "PETR LEUS" -> "Petr Leus"; mixed-case names stay as typed.
  function nameCase(n) {
    n = String(n || '').trim();
    if (n !== n.toLowerCase() && n !== n.toUpperCase()) return n;
    return n.toLowerCase().replace(/(^|[\s'-])([a-z])/g, function (m, p, c) {
      return p + c.toUpperCase();
    });
  }
  // "Invited by A B on 4/17/26" / "Completed 4/17/26 by C D"; only lines that have data.
  function connLines(h) {
    var out = [];
    if (!h) return out;
    var iAt = connDateText(h.invAt);
    var cAt = connDateText(h.cmpAt);
    if (h.invBy || iAt) out.push('Invited' + (h.invBy ? ' by ' + h.invBy : '') + (iAt ? ' on ' + iAt : ''));
    if (h.cmpBy || cAt) out.push('Completed' + (cAt ? ' ' + cAt : '') + (h.cmpBy ? ' by ' + h.cmpBy : ''));
    else if (out.length) out.push('Not yet completed by carrier');
    return out;
  }
  function connectedTip(hwy) {
    return connLines(hwy).join('\n') || 'Connected via Highway';
  }
  // "DNU by Ivan Karpenko on 12/9/26: note"; parts without data are left out.
  function dnuTip(h) {
    var at = connDateText(h && h.dnuAt);
    return 'DNU' + (h && h.dnuBy ? ' by ' + h.dnuBy : '') + (at ? ' on ' + at : '') + (h && h.dnuNote ? ': ' + h.dnuNote : '');
  }
  // A connected record cached before the invite/completion details were stored: fetch them once more.
  function connDateMissing(hit) {
    return !!(hit && hit.id && connKind(hit.connStatus) === 'connected' && (typeof hit.connAt !== 'string' || typeof hit.invAt !== 'string'));
  }
  // Newest claimed invitation, else the newest one.
  function pickInvite(list) {
    var best = null;
    var i;
    var a;
    function t(x) {
      return Date.parse(x && x.created_at) || 0;
    }
    if (!Array.isArray(list)) list = list && (list.connection_invitations || list.data);
    if (!Array.isArray(list)) return null;
    for (i = 0; i < list.length; i++) {
      a = list[i];
      if (!a) continue;
      if (!best || (a.status === 'claimed') > (best.status === 'claimed') || ((a.status === 'claimed') === (best.status === 'claimed') && t(a) > t(best))) best = a;
    }
    return best;
  }
  function connFirst(src) {
    var l = connRecords(src);
    if (l) return l[0] || null;
    return (src && (src.connection || (src.status && (src.carrier_id || src.issuer_id) ? src : null))) || null;
  }
  // Invite + onboarding details for a connected carrier: two parallel fetches, ids read from the connection record.
  function loadConnMore(result, mc, data) {
    var c = connFirst(data);
    if (!c || connKind(result.connStatus) !== 'connected' || typeof result.invAt === 'string') return null;
    var sc = (c.receiver && c.receiver.signed_contract) || {};
    var bad = false;
    function get(u) {
      return gmGet(u, mc).catch(function () {
        bad = true;
        return null;
      });
    }
    var base = 'https://highway.com/monitor/api/v1/';
    return Promise.all([
      c.issuer_id && c.carrier_id
        ? get(base + 'connection_invitations?q%5Bissuer_id_eq%5D=' + encodeURIComponent(c.issuer_id) + '&q%5Bcarrier_id_eq%5D=' + encodeURIComponent(c.carrier_id))
        : null,
      sc.onboarding_packet_id ? get(base + 'onboarding_packets/' + encodeURIComponent(sc.onboarding_packet_id)) : null
    ]).then(function (r) {
      var inv = pickInvite(r[0]);
      var who = (inv && inv.invitors && inv.invitors[0]) || {};
      var pk = r[1] || {};
      result.invBy = nameCase([who.first_name, who.last_name].join(' '));
      result.invAt = (inv && inv.created_at) || '';
      result.cmpAt = pk.completed_at || sc.signed_at || '';
      result.cmpBy = nameCase(pk.user_full_name || sc.signer_name);
      if (bad) {
        delete result.invAt;
        throw new Error('conn more');
      }
    });
  }
  function connectionsUrl(id) {
    return (
      'https://highway.com/monitor/api/v1/connections?q%5Bcarrier_id_eq%5D=' +
      encodeURIComponent(id) +
      '&page=1&per_page=5'
    );
  }
  function insuranceUrl(id) {
    return (
      'https://highway.com/monitor/api/v1/insurance_policies/active_by_carrier_id' +
      '?with_cancelled=true&with_active_pending=true&carrier_id=' +
      encodeURIComponent(id)
    );
  }
  function policyMoney(p, prefer) {
    var limits = (p && p.insurance_limits) || [];
    var i;
    var j;
    var n;
    for (i = 0; i < prefer.length; i++) {
      for (j = 0; j < limits.length; j++) {
        if (!limits[j]) continue;
        if (String(limits[j].is_type || '') !== prefer[i]) continue;
        n = asMoney(limits[j].value);
        if (n != null) return n;
      }
    }
    return asMoney(p && p.limit);
  }
  function applyHwyInsurance(result, data) {
    var list = Array.isArray(data)
      ? data
      : data && Array.isArray(data.insurance_policies)
        ? data.insurance_policies
        : data && Array.isArray(data.data)
          ? data.data
          : [];
    var i;
    var p;
    var t;
    var n;
    for (i = 0; i < list.length; i++) {
      p = list[i];
      if (!p) continue;
      var st = String(p.status || '').toLowerCase();
      if (st && (st.indexOf('cancel') >= 0 || st.indexOf('inactive') >= 0 || st.indexOf('expire') >= 0)) continue;
      t = String(p.is_type || p.type || '');
      if (t === 'motor_truck_cargo') {
        n = policyMoney(p, ['limit']);
        if (n != null) result.cargoAmt = n;
      } else if (t === 'automobile_liability') {
        n = policyMoney(p, ['combined_single_limit', 'limit']);
        if (n != null) result.bipdAmt = n;
      } else if (t === 'commercial_general_liability') {
        n = policyMoney(p, ['general_aggregate', 'each_occurrence', 'limit']);
        if (n != null) result.glAmt = n;
      }
    }
  }

  function searchUrlExact(mc) {
    return API_SEARCH_BASE + '&q%5Bidentifiers_value_eq%5D=' + encodeURIComponent(mc);
  }
  function searchUrlPrefix(mc) {
    return API_SEARCH_BASE + '&q%5Bidentifiers_value_non_padded_start%5D=' + encodeURIComponent(mc);
  }
  function pickCarrierByMc(data, mc) {
    var list = carriersFrom(data);
    var i;
    for (i = 0; i < list.length; i++) {
      if (hasMc(list[i], mc)) return list[i];
    }
    return null;
  }

  var inflight = {};
  var hwyActive = 0;
  var hwyWait = [];
  var hwyExtrasInflight = {};
  var hwyVehiclesInflight = {};
  function applyHwyExtraPack(result, pack) {
    var detail = pack[0];
    var safety = pack[1];
    var conns = pack[2];
    var ins = pack[3];
    if (detail) {
      result.assessment = pickAssessment(detail) || result.assessment;
      var pr1 = pickPartialReasons(detail);
      if (pr1) result.partialWhy = pr1;
      if (result.fleet == null) {
        var f = pickFleet(detail);
        if (f != null) result.fleet = f;
      }
      applyHwyExtras(result, detail);
      applyHwyConn(result, detail);
      if (!cleanCarrierName(result.name)) {
        var detailName = nameFromCarrierObj(detail);
        if (detailName) result.name = detailName;
      }
      result.phone = pickHwyPhone(detail) || result.phone || '';
      var moreDot = pickDot(detail);
      if (moreDot) result.dot = moreDot;
    }
    applyHwyConn(result, conns);
    if (conns && connKind(result.connStatus) === 'connected' && typeof result.connAt !== 'string') result.connAt = '';
    if (ins) {
      applyHwyInsurance(result, ins);
      if (extrasOn('hwy', ['cargo']) && result.cargoAmt == null) result.cargoAmt = 0;
      if (extrasOn('hwy', ['bipd']) && result.bipdAmt == null) result.bipdAmt = 0;
      if (extrasOn('hwy', ['gl']) && result.glAmt == null) result.glAmt = 0;
    }
    var sdet = pickSafetyDetail(safety) || pickSafetyDetail(detail);
    if (sdet) {
      result.safety = sdet.value;
      result.safetyParts = sdet.parts;
      result.safetyDate = sdet.date;
    }
    return result;
  }
  function loadHwyExtras(mc, id, result) {
    if (!id) return Promise.resolve(result);
    if (hwyExtrasInflight[mc]) return hwyExtrasInflight[mc];
    if (failFresh(hwyFailAt, 'x' + mc)) return Promise.resolve(result);
    var extrasFailed = false;
    var okLetters = '';
    var wantLetters = hwyExtrasWant(result);
    var wantDetail = extrasOn('hwy', ['domain', 'alerts']);
    var wantSafety = extrasOn('hwy', ['safety']);
    var wantConn = extrasOn('hwy', ['connection', 'dnu']);
    var wantIns = extrasOn('hwy', ['cargo', 'bipd', 'gl']);
    if (!result.assessment) wantDetail = true;
    var haveParts = hwyPartLetters(result);
    if (haveParts.indexOf('d') >= 0 && result.assessment && typeof result.phone === 'string') wantDetail = false;
    if (haveParts.indexOf('s') >= 0) wantSafety = false;
    if (haveParts.indexOf('c') >= 0) wantConn = connDateMissing(result) && extrasOn('hwy', ['connection']);
    if (haveParts.indexOf('i') >= 0) wantIns = false;
    if (!wantDetail && !wantSafety && !wantConn && !wantIns) {
      if (result && !result.xd) {
        result.xd = '-';
        setCached(mc, result);
      }
      return Promise.resolve(result);
    }
    var detailUrl = 'https://highway.com/monitor/api/v1/carriers/' + id;
    var safetyUrl = detailUrl + '/safety';
    var jobs = [];
    function runExtra(want, url, slot) {
      if (!want) return;
      jobs.push(
        gmGet(url, mc)
          .then(function (data) {
            var pack = [null, null, null, null];
            pack[slot] = data;
            applyHwyExtraPack(result, pack);
            okLetters += 'dsci'.charAt(slot);
            setCached(mc, result);
            if (mcStore[mc]) {
              mcStore[mc].hwy = result;
              try {
                notifyMc(mc);
              } catch (e) {}
            }
            var more = slot === 2 ? loadConnMore(result, mc, data) : null;
            return (
              more &&
              more.then(function () {
                setCached(mc, result);
                try {
                  notifyMc(mc);
                } catch (e2) {}
              })
            );
          })
          .catch(function () {
            extrasFailed = true;
            return null;
          })
      );
    }
    runExtra(wantDetail, detailUrl, 0);
    runExtra(wantSafety, safetyUrl, 1);
    runExtra(wantConn, connectionsUrl(id), 2);
    runExtra(wantIns, insuranceUrl(id), 3);
    hwyExtrasInflight[mc] = Promise.all(jobs)
      .catch(function () {
        return result;
      })
      .then(function () {
        var before = typeof result.xd === 'string' ? result.xd : '';
        var had = before === '-' ? '' : before;
        var add = extrasFailed ? okLetters : wantLetters;
        var j;
        if (extrasFailed) noteFail(hwyFailAt, 'x' + mc, 2 * 60 * 1000);
        else delete hwyFailAt['x' + mc];
        for (j = 0; j < add.length; j++) if (had.indexOf(add.charAt(j)) < 0) had += add.charAt(j);
        if (had || !extrasFailed) result.xd = had || '-';
        setCached(mc, result);
        // "Domain ?" turns into the real check once the detail part is known.
        if (result.xd !== before && mcStore[mc]) {
          var shown = mcStore[mc].hwy;
          if (shown !== result && shown && shown.id === result.id) mcStore[mc].hwy = mergeHwyParts(result, shown);
          else if (!shown || shown.nocache) mcStore[mc].hwy = result;
          try {
            notifyMc(mc);
          } catch (eN) {}
        }
        delete hwyExtrasInflight[mc];
        return result;
      });
    return hwyExtrasInflight[mc];
  }
  function vehiclesUrl(id, page) {
    return (
      'https://highway.com/monitor/api/v1/carriers/' +
      encodeURIComponent(id) +
      '/vehicles?page=' +
      page +
      '&per_page=100'
    );
  }
  function vehiclesFrom(data) {
    if (Array.isArray(data)) return data;
    if (!data || typeof data !== 'object') return [];
    if (Array.isArray(data.vehicles)) return data.vehicles;
    if (Array.isArray(data.carrier_vehicles)) return data.carrier_vehicles;
    if (Array.isArray(data.results)) return data.results;
    if (Array.isArray(data.data)) return data.data;
    if (Array.isArray(data.items)) return data.items;
    return [];
  }
  function plateFromVehicle(v) {
    if (!v || typeof v !== 'object') return '';
    var lcv = v.latest_carrier_vehicle || v.current_carrier_vehicle || v.carrier_vehicle || v;
    var raw =
      (lcv && (lcv.license_plate_number || lcv.plate_number || lcv.plate)) ||
      v.license_plate_number ||
      v.plate_number ||
      '';
    if (raw && typeof raw === 'object') raw = raw.number || raw.value || '';
    if (!raw && lcv && lcv.license_plate && typeof lcv.license_plate === 'object') {
      raw = lcv.license_plate.number || lcv.license_plate.value || '';
    }
    return String(raw || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
  }
  function vinFromVehicle(v) {
    if (!v || typeof v !== 'object') return '';
    return String(v.vin || v.VIN || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
  }
  function kindFromVehicle(v) {
    var t = String((v && (v.is_type || v.type || v.vehicle_type)) || '').toLowerCase();
    if (t === 'trailer' || t.indexOf('trailer') >= 0) return 'trailer';
    if (t === 'power_unit' || t === 'truck' || t === 'tractor' || t.indexOf('power') >= 0) {
      return 'truck';
    }
    return 'other';
  }
  function slimVehicle(v) {
    var plate = plateFromVehicle(v);
    var vin = vinFromVehicle(v);
    if (!plate && !vin) return null;
    return { plate: plate, vin: vin, kind: kindFromVehicle(v) };
  }
  function fetchHwyVehiclePages(mc, id) {
    var all = [];
    var page = 1;
    var maxPages = 15;
    function next() {
      if (page > maxPages) return Promise.resolve(all);
      return gmGet(vehiclesUrl(id, page), mc).then(function (data) {
        var list = vehiclesFrom(data);
        var i;
        for (i = 0; i < list.length; i++) {
          var item = slimVehicle(list[i]);
          if (item) all.push(item);
        }
        page += 1;
        if (!list.length || list.length < 50) return all;
        return next();
      });
    }
    return next();
  }
  function loadHwyVehicles(mc, id, result) {
    if (!id || !result) return Promise.resolve(result);
    if (Array.isArray(result.vehicles) || result.vehiclesFailed) return Promise.resolve(result);
    if (hwyVehiclesInflight[mc]) return hwyVehiclesInflight[mc];
    hwyVehiclesInflight[mc] = fetchHwyVehiclePages(mc, id)
      .then(function (list) {
        result.vehicles = list;
        result.vehiclesFailed = false;
        setCached(mc, result);
        if (mcStore[mc]) {
          mcStore[mc].hwy = result;
          try {
            notifyMc(mc);
          } catch (e) {}
        }
        delete hwyVehiclesInflight[mc];
        return result;
      })
      .catch(function (err) {
        if (err && err.code === 'login' && err.sure) setSessionHwy(false);
        result.vehiclesFailed = true;
        delete hwyVehiclesInflight[mc];
        return result;
      });
    return hwyVehiclesInflight[mc];
  }
  function fetchHwy(mc) {
    return gmGet(searchUrlExact(mc), mc)
      .then(function (data) {
        var best = pickCarrierByMc(data, mc);
        if (best) return best;
        return gmGet(searchUrlPrefix(mc), mc).then(function (data2) {
          return pickCarrierByMc(data2, mc);
        });
      })
      .then(function (best) {
        setSessionHwy(true);
        if (!best) {
          var miss = {
            name: null,
            assessment: 'No MC match',
            fleet: null,
            safety: null,
            alerts: null,
            alertTypes: null,
            cargoAmt: null,
            bipdAmt: null,
            glAmt: null,
            connStatus: '',
            dnu: false,
            emails: [],
            id: null,
            dot: ''
          };
          setCached(mc, miss);
          return miss;
        }
        var result = {
          name: nameFromCarrierObj(best) || null,
          assessment: pickAssessment(best),
          partialWhy: pickPartialReasons(best) || undefined,
          fleet: pickFleet(best),
          safety: pickSafety(best),
          safetyParts: null,
          safetyDate: null,
          alerts: null,
          alertTypes: null,
          cargoAmt: null,
          bipdAmt: null,
          glAmt: null,
          connStatus: null,
          dnu: false,
          emails: [],
          id: best.id || null,
          dot: pickDot(best) || '',
          mcList: mcsFromCarrier(best)
        };
        var bestPhone = pickHwyPhone(best);
        if (bestPhone) result.phone = bestPhone;
        applyHwyExtras(result, best);
        applyHwyConn(result, best);
        if (best.id) loadHwyExtras(mc, best.id, result);
        setCached(mc, result);
        if (mcStore[mc]) {
          mcStore[mc].hwy = result;
          try {
            notifyMc(mc);
          } catch (e0) {}
        }
        return result;
      })
      .catch(function (err) {
        var login = !!(err && err.code === 'login');
        if (login && err.sure) setSessionHwy(false);
        return hwyFailResult(login);
      });
  }
  function hwyFailResult(login) {
    return {
      name: null,
      assessment: login ? 'Sign in' : 'Lookup failed',
      login: !!login,
      fleet: null,
      safety: null,
      alerts: null,
      alertTypes: null,
      cargoAmt: null,
      bipdAmt: null,
      glAmt: null,
      connStatus: null,
      dnu: false,
      emails: [],
      id: null,
      dot: '',
      nocache: true
    };
  }
  function lookupMc(mc, force) {
    if (!force) {
      var cached = getCached(mc);
      if (cached) {
        if (cacheNeedsHwyExtras(cached) && cached.id) loadHwyExtras(mc, cached.id, cached);
        return Promise.resolve(cached);
      }
      if (inflight[mc]) return inflight[mc];
      if (sessionHwy === false) return Promise.resolve(hwyFailResult(true));
      if (failFresh(hwyFailAt, mc)) return Promise.resolve(hwyFailResult(false));
    } else {
      abortHwy(mc);
      delete hwyVehiclesInflight[mc];
    }
    // Keep this lookup's own promise in a variable. The executor below runs before the
    // assignment to inflight[mc] finishes, so reading inflight[mc] inside it gets the old value.
    var mine = null;
    mine = new Promise(function (resolve) {
      function start() {
        hwyActive += 1;
        var ended = false;
        function done(res) {
          if (ended) return;
          ended = true;
          hwyActive -= 1;
          if (hwyActive < 0) hwyActive = 0;
          if (inflight[mc] === mine) delete inflight[mc];
          var r = res || hwyFailResult(false);
          if (r.nocache && !r.login) noteFail(hwyFailAt, mc, 2 * 60 * 1000);
          else if (!r.nocache) delete hwyFailAt[mc];
          resolve(r);
          if (hwyWait.length) hwyWait.shift()();
        }
        var job;
        try {
          job = fetchHwy(mc);
        } catch (eStart) {
          job = Promise.reject(eStart);
        }
        Promise.resolve(job).then(done, function () {
          done(hwyFailResult(false));
        });
      }
      if (hwyActive < 2) start();
      else hwyWait.push(start);
    });
    inflight[mc] = mine;
    return mine;
  }

  function pillClass(assessment) {
    var a = String(assessment || '').toLowerCase();
    if (a.indexOf('fail') >= 0 && a.indexOf('lookup') < 0) return 'hwy-mc-fail';
    if (a.indexOf('partial') >= 0) return 'hwy-mc-partial';
    if (a === 'pass') return 'hwy-mc-pass';
    return 'hwy-mc-wait';
  }

  function unitsClass(fleet) {
    if (fleet == null || fleet === '') return 'hwy-mc-wait';
    var n = Number(fleet);
    if (isNaN(n)) return 'hwy-mc-wait';
    return n >= loadThresh().unitsMin ? 'hwy-mc-units-ok' : 'hwy-mc-units-low';
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var fastTipEl = null;
  var fastTipTimer = 0;
  var fastTipAnchor = null;
  function hideFastTip() {
    if (fastTipTimer) {
      clearTimeout(fastTipTimer);
      fastTipTimer = 0;
    }
    if (fastTipEl && fastTipEl.parentNode) fastTipEl.parentNode.removeChild(fastTipEl);
    fastTipEl = null;
    fastTipAnchor = null;
  }
  function tipAnchorStillHot(anchor) {
    var a = anchor || fastTipAnchor;
    if (!a || !a.isConnected) return false;
    try {
      if (a.matches && a.matches(':hover')) return true;
    } catch (e) {}
    return false;
  }
  function tipPlain(text) {
    if (text && typeof text === 'object') return String(text.plain || '');
    return String(text || '');
  }
  function showFastTip(anchor, text, delay, force) {
    var plain = tipPlain(text);
    var lines = text && typeof text === 'object' && text.lines ? text.lines : null;
    if ((!plain && !(lines && lines.length)) || !anchor) return;
    if (fastTipAnchor === anchor && fastTipEl && fastTipEl.getAttribute('data-ss-tip') === plain) return;
    hideFastTip();
    fastTipAnchor = anchor;
    var wait = delay == null ? 0 : delay;
    function place() {
      fastTipTimer = 0;
      if (!anchor || !anchor.isConnected) return;
      if (!force && wait > 0 && !tipAnchorStillHot(anchor)) return;
      var r = anchor.getBoundingClientRect();
      if (!r.width || !r.height) return;
      if (fastTipEl && fastTipEl.parentNode) fastTipEl.parentNode.removeChild(fastTipEl);
      fastTipEl = el('div', 'ss-fast-tip');
      fastTipEl.setAttribute('data-ss-tip', plain);
      if (lines && lines.length) {
        var li;
        for (li = 0; li < lines.length; li++) {
          fastTipEl.appendChild(el('div', (li === 0 ? 'ss-tip-head' : '') + (lines[li].hi ? ' ss-tip-hwy' : ''), lines[li].text || ''));
        }
      } else {
        var bits = String(plain || '').split('\n');
        if (bits.length > 1) {
          fastTipEl.appendChild(el('div', 'ss-tip-head', bits[0]));
          fastTipEl.appendChild(el('div', '', bits.slice(1).join('\n')));
        } else fastTipEl.textContent = plain;
      }
      (document.documentElement || document.body).appendChild(fastTipEl);
      var tw = fastTipEl.offsetWidth || 200;
      var th = fastTipEl.offsetHeight || 40;
      var left = r.left;
      if (left + tw > window.innerWidth - 8) left = Math.max(8, window.innerWidth - tw - 8);
      var top = r.bottom + 4;
      if (top + th > window.innerHeight - 8) top = Math.max(8, r.top - th - 4);
      fastTipEl.style.left = Math.round(left) + 'px';
      fastTipEl.style.top = Math.round(top) + 'px';
    }
    if (wait <= 0) place();
    else fastTipTimer = setTimeout(place, wait);
  }
  function flashCopied(anchor, restoreTip) {
    if (!anchor) return;
    showFastTip(anchor, 'Copied', 0, true);
    setTimeout(function () {
      if (restoreTip && anchor.matches && anchor.matches(':hover')) showFastTip(anchor, restoreTip);
      else hideFastTip();
    }, 1400);
  }
  // Connected / Not connected pill: one reused light panel under the pill (no native title, no timers).
  var connTipEl = null;
  var connTipAnchor = null;
  function hideConnTip() {
    connTipAnchor = null;
    if (connTipEl) connTipEl.style.display = 'none';
  }
  function showConnTip(anchor, text, wrap) {
    if (!anchor || !text) return;
    if (!connTipEl || !connTipEl.isConnected) {
      connTipEl = el('div', 'ss-conn-tip');
      connTipEl.setAttribute('data-ss-panel', '1');
      (document.body || document.documentElement).appendChild(connTipEl);
    }
    connTipAnchor = anchor;
    while (connTipEl.firstChild) connTipEl.removeChild(connTipEl.firstChild);
    var tipBits = String(text || '').split('\n');
    if (tipBits.length > 1) {
      connTipEl.appendChild(el('div', 'ss-tip-head', tipBits[0]));
      connTipEl.appendChild(el('div', '', tipBits.slice(1).join('\n')));
    } else connTipEl.textContent = text;
    connTipEl.className = wrap ? 'ss-conn-tip ss-conn-tip-wrap' : 'ss-conn-tip';
    connTipEl.style.display = 'block';
    var r = anchor.getBoundingClientRect();
    var tw = connTipEl.offsetWidth;
    var th = connTipEl.offsetHeight;
    var left = r.left;
    if (left + tw > window.innerWidth - 8) left = window.innerWidth - tw - 8;
    if (left < 8) left = 8;
    var top = r.bottom + 4;
    if (top + th > window.innerHeight - 8) top = Math.max(8, r.top - th - 4);
    connTipEl.style.left = left + 'px';
    connTipEl.style.top = top + 'px';
  }
  function bindConnTip(pill, text, wrap) {
    pill.addEventListener('mouseenter', function () {
      // 2026.50.2.1: text may be a function, read when the pointer arrives, so a date that
      // finished loading after the pill was painted is still shown.
      showConnTip(pill, typeof text === 'function' ? text() : text, wrap);
    });
    pill.addEventListener('mouseleave', hideConnTip);
    return pill;
  }
  // A repaint can remove the hovered pill without a mouseleave: drop the panel on the next mouse move.
  document.addEventListener(
    'mouseover',
    function () {
      if (connTipAnchor && !connTipAnchor.isConnected) hideConnTip();
    },
    true
  );
  var authAgeCard = null;
  function hideAuthAgeCard() {
    if (authAgeCard && authAgeCard.parentNode) authAgeCard.parentNode.removeChild(authAgeCard);
    authAgeCard = null;
  }
  function authBoldLine(label, rest) {
    var row = el('div', 'ss-auth-line');
    row.appendChild(el('b', '', label));
    row.appendChild(document.createTextNode(rest));
    return row;
  }
  function showAuthAgeCard(anchor, fg, mc) {
    if (!anchor || !fg) return;
    hideFastTip();
    hideAuthAgeCard();
    var card = el('div', 'ss-auth-card');
    var underYears = Number(loadThresh().authAgeYears);
    if (!isFinite(underYears) || underYears < 0) underYears = 1;
    var months = fg.effectiveMonths != null && fg.effectiveMonths !== '' ? Number(fg.effectiveMonths) : Number(fg.authMonths);
    var underAge = months != null && !isNaN(months) && months < underYears * 12;
    var head = el('div', 'ss-auth-head ' + (fg.majorChange5y || underAge ? 'ss-auth-bad' : 'ss-auth-ok'));
    if (fg.majorChange5y) head.textContent = '\u26a0 Major change within 5 years';
    else if (underAge) {
      var yr = String(underYears);
      head.textContent = '\u26a0 Authority under ' + yr + ' year' + (Number(underYears) === 1 ? '' : 's');
    } else head.textContent = '\u2713 Clean authority (no major changes in 5 years)';
    card.appendChild(head);
    var ch = fg.nameChange;
    if (ch && ch.date) {
      card.appendChild(authBoldLine('Renamed ', authDateShort(ch.date) + ': ' + ch.fromName + ' \u2192 ' + ch.toName));
    }
    var dates = el('div', 'ss-auth-line');
    var wrote = false;
    if (fg.startedDate) {
      dates.appendChild(el('b', '', 'DOT started: '));
      dates.appendChild(document.createTextNode(authDateShort(fg.startedDate)));
      wrote = true;
    }
    if (fg.authSince) {
      if (wrote) dates.appendChild(document.createTextNode(' \u00b7 '));
      dates.appendChild(el('b', '', 'MC active since: '));
      var age = authAgeShort(fg.authMonths);
      dates.appendChild(document.createTextNode(authDateShort(fg.authSince) + (age ? ' (' + age + ')' : '')));
      wrote = true;
    }
    if (wrote) card.appendChild(dates);
    if ((fg.addrChanges || 0) > 0 || (fg.phoneChanges || 0) > 0) {
      var ac = fg.addrChanges || 0;
      var pc = fg.phoneChanges || 0;
      card.appendChild(authBoldLine('Authority history: ', ac + ' address change' + (ac === 1 ? '' : 's') + ', ' + pc + ' phone change' + (pc === 1 ? '' : 's')));
    }
    var dirty = !!(fg.majorChange5y || fg.nameChange || fg.addrChanges || fg.phoneChanges);
    var hash = dirty ? '#contactchangealert' : '#authority';
    var foot = el('div', 'ss-auth-foot');
    foot.appendChild(document.createTextNode('Click pill \u2192 opens '));
    foot.appendChild(el('span', 'ss-auth-url', 'carrier411.com/manager/companydetail.cfm?docket=' + docketFromMc(mc) + hash));
    card.appendChild(foot);
    var caret = el('span', 'ss-auth-caret');
    card.appendChild(caret);
    (document.body || document.documentElement).appendChild(card);
    var r = anchor.getBoundingClientRect();
    var cardW = card.offsetWidth || 280;
    var cardH = card.offsetHeight || 80;
    var below = r.bottom + 10 + cardH <= window.innerHeight - 8 || r.top < cardH + 16;
    card.classList.add(below ? 'ss-auth-below' : 'ss-auth-above');
    var top = below ? r.bottom + 10 : Math.max(8, r.top - cardH - 10);
    if (top + cardH > window.innerHeight - 8) top = Math.max(8, window.innerHeight - cardH - 8);
    var left = r.left;
    if (left + cardW > window.innerWidth - 8) left = Math.max(8, window.innerWidth - cardW - 8);
    if (left < 8) left = 8;
    card.style.left = Math.round(left) + 'px';
    card.style.top = Math.round(top) + 'px';
    var caretLeft = r.left + r.width / 2 - left - 6;
    if (caretLeft < 12) caretLeft = 12;
    if (caretLeft > cardW - 20) caretLeft = cardW - 20;
    caret.style.left = Math.round(caretLeft) + 'px';
    authAgeCard = card;
  }
  function bindHoverTip(el, text) {
    if (!el) return el;
    el._ssTip = text || '';
    if (el._ssTipBound) return el;
    el._ssTipBound = true;
    el.addEventListener('mouseenter', function () {
      if (el.classList && el.classList.contains('ss-copied')) return;
      var t = el._ssTip;
      if (typeof t === 'function') t = t();
      if (t) showFastTip(el, t, 0);
    });
    el.addEventListener('mouseleave', hideFastTip);
    return el;
  }
  document.addEventListener(
    'scroll',
    function () {
      if (connTipAnchor) hideConnTip();
      hideAuthAgeCard();
      if (tipAnchorStillHot()) return;
      hideFastTip();
    },
    true
  );
  function hwyCheckEl() {
    var img = document.createElement('img');
    img.className = 'hwy-check';
    img.src = HWY_CHECK;
    img.alt = '';
    img.width = 13;
    img.height = 13;
    img.draggable = false;
    return img;
  }
  function hwyXEl() {
    var img = document.createElement('img');
    img.className = 'hwy-x';
    img.src = HWY_X;
    img.alt = '';
    img.width = 13;
    img.height = 13;
    img.draggable = false;
    return img;
  }
  function shortPillLabel(text) {
    var t = String(text || '');
    var m = t.match(/^(\d+|\?) units?$/);
    if (m) return m[1] + 'u';
    if (t === 'Domain Mismatch') return 'Mismatch';
    if (t === 'Not connected') return 'Not conn.';
    if (t === 'No carrier email') return 'No email';
    if (t === 'Connected') return 'Conn.';
    return t;
  }
  function addPill(parent, cls, text, title) {
    var p = el('span', 'hwy-mc-pill ' + cls, text);
    var sh = shortPillLabel(text);
    if (sh !== String(text || '')) p.setAttribute('data-ss-short', sh);
    if (title) bindHoverTip(p, title);
    parent.appendChild(p);
    return p;
  }
  function isAlnumChar(c) {
    var code = c.charCodeAt(0);
    return (code >= 48 && code <= 57) || (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
  }
  function isPlateSepChar(c) {
    return c === ' ' || c === '-' || c === '.' || c === '\u00a0';
  }
  function findNormHits(text, token) {
    var hits = [];
    var tok = String(token || '').toUpperCase();
    if (!tok || tok.length < 4) return hits;
    var s = String(text || '');
    var i = 0;
    var n = s.length;
    while (i < n) {
      while (i < n && !isAlnumChar(s.charAt(i))) i++;
      if (i >= n) break;
      var start = i;
      var built = '';
      var j = i;
      while (j < n && built.length < tok.length) {
        var ch = s.charAt(j);
        if (isAlnumChar(ch)) {
          built += ch.toUpperCase();
          j++;
        } else if (isPlateSepChar(ch) && built.length) {
          j++;
        } else break;
      }
      if (built === tok) {
        if (start > 0 && isAlnumChar(s.charAt(start - 1))) {
          i = start + 1;
          continue;
        }
        if (j < n && isAlnumChar(s.charAt(j))) {
          i = start + 1;
          continue;
        }
        hits.push({ start: start, end: j });
        i = j;
      } else {
        i = start + 1;
      }
    }
    return hits;
  }
  function findTokenHitsInText(text, tokens) {
    var hits = [];
    var ti;
    for (ti = 0; ti < (tokens || []).length; ti++) {
      var tok = tokens[ti];
      if (!tok) continue;
      var found = findNormHits(text, tok);
      var hi;
      for (hi = 0; hi < found.length; hi++) hits.push(found[hi]);
    }
    hits.sort(function (a, b) {
      return a.start - b.start || b.end - a.end;
    });
    var out = [];
    var lastEnd = 0;
    var i;
    for (i = 0; i < hits.length; i++) {
      if (hits[i].start < lastEnd) continue;
      out.push(hits[i]);
      lastEnd = hits[i].end;
    }
    return out;
  }
  var eqHiState = null;
  function unwrapEquipHi(scope) {
    var root = scope || document;
    if (!root || !root.querySelectorAll) return;
    var marks = root.querySelectorAll('mark.ss-eq-hi');
    var i;
    for (i = 0; i < marks.length; i++) {
      var m = marks[i];
      var p = m.parentNode;
      if (!p) continue;
      while (m.firstChild) p.insertBefore(m.firstChild, m);
      p.removeChild(m);
      if (p.normalize) p.normalize();
    }
  }
  function hideEquipHi() {
    eqHiState = null;
    unwrapEquipHi(document);
    document.querySelectorAll('.ss-rate-wrap.ss-eq-hi').forEach(function (n) {
      n.classList.remove('ss-eq-hi', 'ss-eq-hi-pass', 'ss-eq-hi-fail');
    });
  }
  function paintEquipHi() {
    if (!eqHiState || !eqHiState.msg || !eqHiState.msg.isConnected) {
      hideEquipHi();
      return;
    }
    var msg = eqHiState.msg;
    var box =
      (msg.querySelector && (msg.querySelector('div.a3s') || msg.querySelector('div.ii.gt'))) || msg;
    unwrapEquipHi(box);
    var fail = !!eqHiState.fail;
    var vals = eqHiState.vals || [];
    if (!vals.length) return;
    var nodes = collectTextNodes(box);
    var i;
    for (i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!n || !n.nodeValue || !n.parentNode) continue;
      if (n.parentElement && n.parentElement.closest && n.parentElement.closest('.ss-eq-hi')) continue;
      if (!isShown(n.parentElement || n)) continue;
      var hits = findTokenHitsInText(n.nodeValue, vals);
      if (!hits.length) continue;
      var text = n.nodeValue;
      var parent = n.parentNode;
      var last = 0;
      var frag = document.createDocumentFragment();
      var h;
      for (h = 0; h < hits.length; h++) {
        var hit = hits[h];
        if (hit.start > last) frag.appendChild(document.createTextNode(text.slice(last, hit.start)));
        var mark = document.createElement('mark');
        mark.className = 'ss-eq-hi ' + (fail ? 'ss-eq-hi-fail' : 'ss-eq-hi-pass');
        mark.appendChild(document.createTextNode(text.slice(hit.start, hit.end)));
        frag.appendChild(mark);
        last = hit.end;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      parent.replaceChild(frag, n);
    }
  }
  function showEquipHi(msg, vals, fail) {
    eqHiState = { msg: msg, vals: vals || [], fail: !!fail };
    paintEquipHi();
  }
  function bindEquipHi(pill, msg, spec) {
    if (!pill || !msg || !spec || !spec.vals || !spec.vals.length) return pill;
    if (pill._ssEqBound) return pill;
    pill._ssEqBound = true;
    pill.addEventListener('mouseenter', function () {
      showEquipHi(msg, spec.vals, /hwy-mc-fail/.test(pill.className || ''));
    });
    pill.addEventListener('mouseleave', hideEquipHi);
    return pill;
  }
  function bindRateHi(el, msg, amount) {
    if (!el || !msg || amount == null) return el;
    if (el._ssRateHiBound) return el;
    el._ssRateHiBound = true;
    el.addEventListener('mouseenter', function () {
      var wraps = msg.querySelectorAll('.ss-rate-wrap[data-ss-rate="' + String(amount) + '"]');
      if (wraps.length) {
        hideEquipHi();
        var i;
        for (i = 0; i < wraps.length; i++) {
          wraps[i].classList.add('ss-eq-hi', 'ss-eq-hi-pass');
        }
        eqHiState = { msg: msg, vals: [], fail: false };
        return;
      }
      var amt = String(amount);
      var comma = amt.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      showEquipHi(msg, comma === amt ? [amt] : [amt, comma], false);
    });
    el.addEventListener('mouseleave', hideEquipHi);
    return el;
  }
  function paintEquipPill(parent, spec, msg) {
    if (!spec || !spec.text) return;
    var p = addPill(parent, spec.cls, spec.text, spec.title);
    if (spec.check) p.appendChild(hwyCheckEl());
    else if (spec.x) p.appendChild(hwyXEl());
    bindEquipHi(p, msg, spec);
    return p;
  }
  function messageBodyText(msg) {
    if (!msg) return '';
    return unquotedMessageText(messageBodyBox(msg));
  }
  function normPlateToken(s) {
    return String(s || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
  }
  var PLATE_STOP = {
    IS: 1, AM: 1, PM: 1, AT: 1, TO: 1, OF: 1, ON: 1, NO: 1, BE: 1, AS: 1, BY: 1, UP: 1,
    IT: 1, IF: 1, SO: 1, AN: 1, MY: 1, ME: 1, WE: 1, HE: 1, DO: 1, GO: 1, THE: 1, AND: 1,
    FOR: 1, ARE: 1, WAS: 1, HAS: 1, HAD: 1, NOT: 1, BUT: 1, OUT: 1, ETA: 1, APT: 1, PO: 1,
    ST: 1, RD: 1, AVE: 1, HWY: 1, MI: 1, HR: 1, HRS: 1, MIN: 1, MINS: 1, MILE: 1, MILES: 1,
    EMPTY: 1, LOAD: 1, LOADED: 1, AWAY: 1, FROM: 1, WITH: 1, THIS: 1, THAT: 1, UNIT: 1,
    UNITS: 1, TRUCK: 1, TRUCKS: 1, TRAILER: 1, TRAILERS: 1, PLATE: 1, PLATES: 1, TAG: 1,
    TAGS: 1, LATE: 1, LEFT: 1, LIVE: 1, DISPATCH: 1, DRIVER: 1, PHONE: 1, EMAIL: 1
  };
  function plateLetterPrefix(p) {
    var m = String(p || '').match(/^([A-Z]+)/);
    return m ? m[1] : '';
  }
  function plateLetterSuffix(p) {
    var m = String(p || '').match(/([A-Z]+)$/);
    return m ? m[1] : '';
  }
  var PLATE_UNITS = {
    LB: 1, LBS: 1, KG: 1, KGS: 1, FT: 1, IN: 1, MI: 1, HR: 1, HRS: 1, MPH: 1,
    TON: 1, TONS: 1, PCS: 1, DEG: 1, GAL: 1, OZ: 1, CM: 1, MM: 1, KM: 1, F: 1, C: 1
  };
  function plateLooksLikeMeasure(text, start, end, tok) {
    var p = normPlateToken(tok);
    var suf = plateLetterSuffix(p);
    if (suf && (PLATE_UNITS[suf] || PLATE_STOP[suf])) return true;
    var rest = String(text || '')
      .slice(end, end + 20)
      .toUpperCase();
    if (
      /^\s*(LBS?|#|POUNDS?|KGS?|KILOS?|FEET|FT\b|INCH(?:ES)?|IN\b|MILES?|MI\b|KMS?|HOURS?|HRS?\b|MINS?\b|MINUTES?|AWAY|OUT\b|EMPTY|LOADED|LATE|PALLETS?|SKIDS?|CASES?|PIECES?|MPH|DEGREES?)\b/.test(
        rest
      )
    ) {
      return true;
    }
    var left = String(text || '')
      .slice(Math.max(0, start - 14), start)
      .toUpperCase();
    if (/\$\s*$/.test(left) || /\b(?:RATE|RPM|PAY|WEIGHT|WT|LBS?|POUNDS?)\s*$/.test(left)) return true;
    return false;
  }
  function looksLikePlateToken(tok, plateWordCue) {
    var p = normPlateToken(tok);
    if (p.length < 5 || p.length > 8) return false;
    if (/^(MC|DOT|US|USDOT)[0-9]+$/.test(p)) return false;
    if (/^[0-9]{2,3}X[0-9]{2,3}$/.test(p)) return false;
    if (/^X[0-9]+$/.test(p) || /^[0-9]+X$/.test(p)) return false;
    if (PLATE_STOP[p]) return false;
    var prefix = plateLetterPrefix(p);
    var suffix = plateLetterSuffix(p);
    var digits = (p.match(/[0-9]/g) || []).length;
    var letters = (p.match(/[A-Z]/g) || []).length;
    if (suffix && (PLATE_UNITS[suffix] || PLATE_STOP[suffix])) return false;
    if (prefix && PLATE_STOP[prefix] && digits === p.length - prefix.length) return false;
    if (!plateWordCue && prefix && USPS_ST[prefix] && letters === 2 && digits === 5) return false;
    if (!plateWordCue && p.length < 6) return false;
    if (letters && digits) {
      if (digits < 2) return false;
      return true;
    }
    if (plateWordCue && /^[0-9]{5,8}$/.test(p)) return true;
    return false;
  }
  function pushUniqStr(arr, v) {
    if (!v || arr.indexOf(v) >= 0) return;
    arr.push(v);
  }
  function lastWordIndex(text, re) {
    var last = -1;
    var r = new RegExp(re.source, 'g');
    var m;
    while ((m = r.exec(text))) last = m.index;
    return last;
  }
  function plateKindFromLeft(left) {
    var trailerAt = lastWordIndex(left, /\b(?:TRAILERS?|TRLRS?|TRL)\b/);
    var truckAt = lastWordIndex(left, /\b(?:TRUCKS?|TRACTORS?|POWER\s*UNITS?)\b/);
    if (trailerAt < 0 && truckAt < 0) return 'unlabeled';
    if (trailerAt > truckAt) return 'trailer';
    if (truckAt > trailerAt) return 'truck';
    return 'unlabeled';
  }
  function findEquipMentions(text) {
    var raw = String(text || '').replace(/\s+/g, ' ');
    var upper = raw.toUpperCase();
    var truckPlates = [];
    var trailerPlates = [];
    var unlabeledPlates = [];
    var truckVins = [];
    var used = {};
    var m;
    var vinRe = /\b([A-HJ-NPR-Z0-9]{17})\b/g;
    while ((m = vinRe.exec(upper))) {
      var vin = m[1];
      if (!/[A-Z]/.test(vin) || !/[0-9]/.test(vin)) continue;
      pushUniqStr(truckVins, vin);
      var vi;
      for (vi = m.index; vi < m.index + m[0].length; vi++) used[vi] = true;
    }
    function addPlateHit(cand, abs, rawLen, plateWordCue) {
      if (used[abs]) return;
      if (!looksLikePlateToken(cand, plateWordCue)) return;
      if (plateLooksLikeMeasure(upper, abs, abs + rawLen, cand)) return;
      var np = normPlateToken(cand);
      var k;
      for (k = abs; k < abs + rawLen; k++) used[k] = true;
      var left = upper.slice(Math.max(0, abs - 36), abs);
      var kind = plateKindFromLeft(left);
      if (kind === 'truck') pushUniqStr(truckPlates, np);
      else if (kind === 'trailer') pushUniqStr(trailerPlates, np);
      else pushUniqStr(unlabeledPlates, np);
    }
    function scanWindow(from, to, plateWordCue) {
      var window = upper.slice(from, to);
      var localRe =
        /\b([0-9]{1,3}[A-Z]{2,4}[0-9]{1,4}|[A-Z]{1,3}[\- ]?[0-9]{3,6}[A-Z]{0,2}|[A-Z]{3,4}[0-9]{2,4}|[0-9]{3,6}[\- ]?[A-Z]{1,3}|[0-9]{5,8})\b/g;
      var pm;
      while ((pm = localRe.exec(window))) {
        addPlateHit(pm[1] || pm[0], from + pm.index, pm[0].length, plateWordCue);
      }
    }
    var cueRe =
      /\b(?:LICENSE\s*PLATES?|LIC(?:ENSE)?\s*PLATES?|PLATES?|PLTS?|TAGS?|L\/P|\bLP\b)(?:\s*(?:#|NO\.?|NUM(?:BER)?)?)?:?/g;
    while ((m = cueRe.exec(upper))) {
      scanWindow(Math.max(0, m.index - 14), Math.min(upper.length, m.index + m[0].length + 24), true);
    }
    var strongRe =
      /\b([0-9]{1,3}[A-Z]{3}[0-9]{1,3}|[A-Z]{1,3}[-\s]?[0-9]{4,6}[A-Z]{0,2}|[0-9]{4,6}[-\s]?[A-Z]{1,3})\b/g;
    while ((m = strongRe.exec(upper))) {
      addPlateHit(m[1] || m[0], m.index, m[0].length, false);
    }
    return {
      truckPlates: truckPlates,
      trailerPlates: trailerPlates,
      unlabeledPlates: unlabeledPlates,
      truckVins: truckVins,
      any:
        !!(
          truckPlates.length ||
          trailerPlates.length ||
          unlabeledPlates.length ||
          truckVins.length
        )
    };
  }
  function needEquipFetch(found) {
    if (!found || !found.any) return false;
    if (
      (found.truckPlates.length || found.trailerPlates.length || found.unlabeledPlates.length) &&
      extrasOn('hwy', ['truckPlate', 'trailerPlate'])
    ) {
      return true;
    }
    if (found.truckVins.length && extrasOn('hwy', ['truckVin'])) return true;
    return false;
  }
  function ensureHwyVehicles(mc, state) {
    var hwy = state && state.hwy;
    if (!hwy || !hwy.id || hwy.login) return;
    if (Array.isArray(hwy.vehicles) || hwy.vehiclesFailed) return;
    loadHwyVehicles(mc, hwy.id, hwy);
  }
  function anyListed(values, map) {
    var i;
    for (i = 0; i < values.length; i++) {
      if (map[values[i]]) return true;
    }
    return false;
  }
  function equipMatchSpec(ok, text, vals) {
    var spec;
    if (ok) {
      spec = {
        text: text,
        cls: 'hwy-mc-pass',
        title: "On this carrier's Highway equipment list.",
        check: true
      };
    } else {
      spec = {
        text: text,
        cls: 'hwy-mc-fail',
        title: "Not on this carrier's Highway equipment list.",
        x: true
      };
    }
    spec.vals = vals || [];
    return spec;
  }
  function planEquipPills(found, hwy) {
    var out = {};
    if (!found || !found.any || !hwy || !Array.isArray(hwy.vehicles)) return out;
    var truckPlateMap = {};
    var trailerPlateMap = {};
    var truckVinMap = {};
    var i;
    for (i = 0; i < hwy.vehicles.length; i++) {
      var v = hwy.vehicles[i];
      if (!v) continue;
      if (v.plate) {
        if (v.kind === 'trailer') trailerPlateMap[v.plate] = true;
        else truckPlateMap[v.plate] = true;
      }
      if (v.vin && v.kind !== 'trailer') truckVinMap[v.vin] = true;
    }
    var unlabTruck = [];
    var unlabTrailer = [];
    for (i = 0; i < found.unlabeledPlates.length; i++) {
      var p = found.unlabeledPlates[i];
      if (truckPlateMap[p]) unlabTruck.push(p);
      else if (trailerPlateMap[p]) unlabTrailer.push(p);
    }
    var truckWant = found.truckPlates.concat(unlabTruck);
    var trailerWant = found.trailerPlates.concat(unlabTrailer);
    if (truckWant.length) {
      out.truckPlate = equipMatchSpec(anyListed(truckWant, truckPlateMap), 'Truck plate', truckWant);
    }
    if (trailerWant.length) {
      out.trailerPlate = equipMatchSpec(
        anyListed(trailerWant, trailerPlateMap),
        'Trailer plate',
        trailerWant
      );
    }
    if (found.truckVins.length) {
      out.truckVin = equipMatchSpec(anyListed(found.truckVins, truckVinMap), 'Truck VIN', found.truckVins);
    }
    return out;
  }

  var partialPopEl = null;
  function closePartialPop() {
    if (partialPopEl && partialPopEl.parentNode) partialPopEl.parentNode.removeChild(partialPopEl);
    partialPopEl = null;
  }
  function togglePartialPop(anchor, mc, reasons) {
    var same = partialPopEl && partialPopEl._ssAnchor === anchor;
    closePartialPop();
    if (same) return;
    try {
      hideFastTip();
    } catch (eT) {}
    var pop = el('div', 'ss-partial-pop');
    pop._ssAnchor = anchor;
    pop.appendChild(el('b', '', 'Why Partial (Highway rules)'));
    var ul = document.createElement('ul');
    (reasons || []).forEach(function (r) {
      ul.appendChild(el('li', '', r));
    });
    pop.appendChild(ul);
    var a = document.createElement('a');
    a.href = hwyPageUrl(mc);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = 'Open on Highway \u2197';
    pop.appendChild(a);
    var r0 = anchor.getBoundingClientRect();
    pop.style.left = Math.max(4, Math.min(window.innerWidth - 270, r0.left + window.scrollX)) + 'px';
    pop.style.top = r0.bottom + window.scrollY + 4 + 'px';
    document.body.appendChild(pop);
    partialPopEl = pop;
  }
  document.addEventListener(
    'mousedown',
    function (ev) {
      if (!partialPopEl) return;
      var t = ev.target;
      if (t && t.closest && (t.closest('.ss-partial-pop') || t === partialPopEl._ssAnchor)) return;
      closePartialPop();
    },
    true
  );
  document.addEventListener(
    'keydown',
    function (ev) {
      if (partialPopEl && ev.key === 'Escape') closePartialPop();
    },
    true
  );
  function paintHwyPills(hwyHit, state, fromAddr, compact, msg, mc, sumSender) {
    hwyHit.appendChild(logoImg(HWY_LOGO, 'Highway'));
    if (state.hwy && state.hwy.login) {
      addPill(hwyHit, 'hwy-mc-wait', 'Sign in', 'Sign in to Highway');
      return;
    }
    if (!state.hwy) {
      addPill(hwyHit, 'hwy-mc-wait', 'Loading', 'Looking up Highway. Click the Highway icon to retry.');
      return;
    }
    var found = { any: false };
    var equip = {};
    if (extrasOn('hwy', ['truckPlate', 'trailerPlate', 'truckVin'])) {
      found = findEquipMentions(messageBodyText(msg));
      if (needEquipFetch(found)) ensureHwyVehicles(mc, state);
      equip = planEquipPills(found, state.hwy);
    }
    var order = loadSettings().hwy;
    var i;
    for (i = 0; i < order.length; i++) {
      if (!order[i].on) continue;
      var id = order[i].id;
      if (id === 'assessment') {
        var label = state.hwy.assessment || 'No assessment';
        var aPill = addPill(hwyHit, pillClass(label) + ' ss-verdict', compactAssessment(label), label);
        if (isHwyFailLabel(label) && aPill) {
          aPill.className += ' ss-fail-mail';
          aPill.firstChild.nodeValue = compactAssessment(label) + ' \u25be';
          aPill.appendChild(mailIcoEl());
          bindHoverTip(aPill, 'Reply: you do not pass Highway');
          aPill.addEventListener('click', function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            openHwyFailDraft(messageRoot(aPill) || msg);
          });
        } else if (aPill && /partial/i.test(label) && state.hwy.partialWhy && state.hwy.partialWhy.length) {
          aPill.classList.add('ss-partial-click');
          aPill.firstChild.nodeValue = compactAssessment(label) + ' \u25be';
          aPill.addEventListener('click', function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            togglePartialPop(aPill, mc, state.hwy.partialWhy);
          });
        }
      } else if (id === 'units') {
        addPill(
          hwyHit,
          unitsClass(state.hwy.fleet),
          unitsPillText(state.hwy.fleet),
          'Power units on Highway'
        );
      } else if (id === 'safety') {
        var sVal = state.hwy.safety;
        var sDet = state.hwy.safetyParts
          ? { value: sVal, parts: state.hwy.safetyParts, date: state.hwy.safetyDate }
          : sVal != null
            ? { value: sVal, parts: [], date: null }
            : null;
        addPill(hwyHit, safetyClass(sVal), safetyPillText(sVal), safetyTitle(sDet));
      } else if (id === 'alerts') {
        var ap = alertPill({ count: state.hwy.alerts, types: state.hwy.alertTypes || [] });
        if (ap) addPill(hwyHit, ap.cls, ap.text, ap.title);
      } else if (id === 'cargo') {
        var cp = cargoPill(state.hwy.cargoAmt);
        if (cp) addPill(hwyHit, cp.cls, cp.text, cp.title);
      } else if (id === 'bipd') {
        var bp = bipdPill(state.hwy.bipdAmt);
        if (bp) addPill(hwyHit, bp.cls, bp.text, bp.title);
      } else if (id === 'gl') {
        var gp = glPill(state.hwy.glAmt);
        if (gp) addPill(hwyHit, gp.cls, gp.text, gp.title);
      } else if (id === 'connection') {
        if (connKind(state.hwy.connStatus) === 'connected') {
          bindConnTip(
            addPill(hwyHit, 'hwy-mc-pass', 'Connected'),
            (function (mcKey, painted) {
              return function () {
                var cands = [(mcStore[mcKey] && mcStore[mcKey].hwy) || null, painted, getCached(mcKey)];
                var ci;
                for (ci = 0; ci < cands.length; ci++) {
                  if (cands[ci] && connKind(cands[ci].connStatus) === 'connected' && connLines(cands[ci]).length) return connectedTip(cands[ci]);
                }
                return connectedTip(cands[0] || painted);
              };
            })(mc, state.hwy),
            true
          );
        } else {
          bindConnTip(addPill(hwyHit, 'hwy-mc-noconn', 'Not connected'), 'Not connected on Highway');
        }
      } else if (id === 'dnu') {
        if (state.hwy.dnu || isDnuStatus(state.hwy.connStatus)) {
          if (state.hwy.dnuNote || state.hwy.dnuBy) bindConnTip(addPill(hwyHit, 'hwy-mc-dnu', 'DNU'), dnuTip(state.hwy), true);
          else addPill(hwyHit, 'hwy-mc-dnu', 'DNU', 'Highway Do Not Use is on');
        }
      } else if (id === 'domain') {
        var db = domainBadgeFor(fromAddr, state.hwy);
        if (db && sumSender) db.title = sumSenderTip(db.title, fromAddr);
        if (db) {
          var dPill = addPill(hwyHit, db.cls, db.text, db.title);
          if (db.check && dPill) dPill.appendChild(hwyCheckEl());
          else if (dPill && db.text === 'Domain Mismatch') dPill.appendChild(hwyXEl());
        }
      } else if (id === 'truckPlate') {
        paintEquipPill(hwyHit, equip.truckPlate, msg);
      } else if (id === 'trailerPlate') {
        paintEquipPill(hwyHit, equip.trailerPlate, msg);
      } else if (id === 'truckVin') {
        paintEquipPill(hwyHit, equip.truckVin, msg);
      }
    }
    var hwyLogo = hwyHit.querySelector('.hwy-mc-logo');
    if (hwyLogo) {
      bindHoverTip(
        hwyLogo,
        carrierDisplayName(mc, state) ? carrierDisplayName(mc, state) + ' (open Highway)' : 'Open Highway'
      );
    }
  }

  // 2026.50.2.9: Carrier411 "Retry" -> one automatic background retry ~5 s later. The Retry pill still opens the tab.
  var C411_AUTO_RETRY_MS = 5000;
  var c411AutoRetryDone = {};
  function runC411BackgroundRetry(mc) {
    mc = normMc(mc);
    if (!mc) return;
    if (sessionC411 === false) return; // never auto-relogin; signed out stays "Sign in"
    // Global Carrier411 back-off / cool-down is respected; only the per-MC failure wait is bypassed.
    if (c411BackedOff() || c411Cooling()) return;
    delete c411FailAt[mc];
    lookupC411(mc, false).then(
      function (fg) {
        applyC411ToMc(mc, fg || { ok: false, hasFg: false, error: true });
        schedulePaintBar();
      },
      function () {}
    );
  }
  function scheduleC411AutoRetry(mc) {
    mc = normMc(mc);
    if (!mc || c411AutoRetryDone[mc]) return;
    c411AutoRetryDone[mc] = true; // once per MC per page
    setTimeout(function () {
      try {
        var st = mcStore[mc];
        if (!st || !st.fg || !st.fg.error || st.fg.login) return; // already resolved
        runC411BackgroundRetry(mc);
      } catch (eAr) {}
    }, C411_AUTO_RETRY_MS);
  }

  function paintC411Pills(c411Hit, state, mc, compact) {
    c411Hit.appendChild(logoImg(C411_LOGO, 'Carrier411'));
    if ((sessionC411 === false && (!state.fg || state.fg.login || state.fg.error)) || (state.fg && state.fg.login)) {
      var c4Login = addPill(c411Hit, 'hwy-mc-wait ss-login-action', 'Sign in to Carrier411', 'Carrier411 is signed out in this browser. Click to open the Carrier411 sign-in page.');
      c4Login.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        window.open(C411_LOGIN_URL, '_blank', 'noopener');
      });
      var loginLogo = c411Hit.querySelector('.hwy-mc-logo');
      if (loginLogo) bindHoverTip(loginLogo, 'Login to Carrier411');
      return;
    }
    if (!state.fg) {
      addPill(c411Hit, 'hwy-mc-wait', 'Loading', 'Looking up Carrier411').setAttribute('data-ss-c411-loading', '1');
      armC411PaintWatch();
      return;
    }
    if (state.fg.error) {
      addPill(c411Hit, 'hwy-mc-wait', 'Retry', 'Carrier411 lookup did not finish. Click the Carrier411 icon to retry.');
      try {
        scheduleC411AutoRetry(mc);
      } catch (eRf) {}
      return;
    }
    var order = loadSettings().c411;
    var i;
    var fgOn = false;
    for (i = 0; i < order.length; i++) if (order[i].id === 'fg' && order[i].on) fgOn = true;
    if (fgOn) {
      if (state.fg.hasFg) {
        var d0 = compactFgDate(state.fg.date);
        addPill(c411Hit, 'hwy-mc-fail ss-fgbad', d0 ? 'FG ' + d0 : 'FG', fgTipText(state.fg));
      } else {
        addPill(c411Hit, 'hwy-mc-partial ss-fgok', 'No FG', 'No FreightGuard reports');
      }
    }
    if (state.fg.authority === 'active' || (state.fg.authMonths != null && state.fg.authMonths !== '') || (state.fg.effectiveMonths != null && state.fg.effectiveMonths !== '')) {
      var months = state.fg.effectiveMonths != null && state.fg.effectiveMonths !== '' ? state.fg.effectiveMonths : state.fg.authMonths;
      var ageTxt = authAgeLabel(months);
      var redUnder = Number(loadThresh().authAgeYears);
      if (!isFinite(redUnder) || redUnder < 0) redUnder = 1;
      var ageCls = (months != null && months !== '' && Number(months) < redUnder * 12) || state.fg.majorChange5y ? 'hwy-mc-fail' : 'hwy-mc-pass';
      var agePill = addPill(c411Hit, ageCls, ageTxt);
      var dirty = !!(state.fg.majorChange5y || state.fg.nameChange || state.fg.addrChanges || state.fg.phoneChanges);
      var ageLink = document.createElement('a');
      ageLink.className = agePill.className;
      ageLink.textContent = agePill.textContent;
      if (agePill.getAttribute('data-ss-short')) ageLink.setAttribute('data-ss-short', agePill.getAttribute('data-ss-short'));
      ageLink.href = C411_URL + encodeURIComponent(docketFromMc(mc)) + (dirty ? '#contactchangealert' : '#authority');
      ageLink.target = '_blank';
      ageLink.rel = 'noopener noreferrer';
      ageLink.setAttribute('data-ss-auth-age', '1');
      ageLink.addEventListener('mouseenter', function () {
        showAuthAgeCard(ageLink, state.fg, mc);
      });
      ageLink.addEventListener('mouseleave', hideAuthAgeCard);
      ageLink.addEventListener('click', function (ev) {
        ev.stopPropagation();
      });
      c411Hit.replaceChild(ageLink, agePill);
    }
    for (i = 0; i < order.length; i++) {
      if (!order[i].on) continue;
      var id = order[i].id;
      if (id === 'fg') {
        continue;
      } else if (id === 'rating') {
        var rp = ratingPill(state.fg.rating);
        if (!rp) {
          rp = {
            text: 'NR',
            cls: 'hwy-mc-wait',
            title: 'Carrier411 safety rating not listed yet. Click the badge to open Carrier411.'
          };
        }
        addPill(c411Hit, rp.cls, rp.text, rp.title);
      } else if (id === 'related') {
        if (state.fg.related) {
          addPill(c411Hit, 'hwy-mc-fail', 'Related cos', 'Carrier411: related companies detected');
        }
      } else if (id === 'loss') {
        if (state.fg.loss) {
          addPill(
            c411Hit,
            'hwy-mc-dnu',
            'Freight loss',
            'Carrier411: unjustified loss of freight reported'
          );
        }
      }
    }
    var c411Logo = c411Hit.querySelector('.hwy-mc-logo');
    if (c411Logo) bindHoverTip(c411Logo, 'Open Carrier411 for ' + docketFromMc(mc));
  }

  var mcStore = {};
  function inQuoted(node) {
    var el = node && node.nodeType === 3 ? node.parentElement : node;
    return !!(
      el &&
      el.closest &&
      el.closest('.gmail_quote, .gmail_extra, .gmail_attr, blockquote.gmail_quote, .adL')
    );
  }
  function inOpenThreadMail(el) {
    if (!el || !el.closest) return false;
    if (
      el.closest(
        'tr.zA, [contenteditable="true"], [g_editable="true"], [role="dialog"], #compose-dialog, #reply-editor, form[role="search"], [role="search"]'
      )
    ) {
      return false;
    }
    if (
      el.closest(
        'h2.hP, h2[data-thread-perm-id], h2[data-legacy-thread-id], .h7, div.kv, .adn, .gs, [data-legacy-message-id], [data-message-id], div.a3s, div.ii.gt, .iA.g6, .nH.a98, .nH.ao8'
      )
    ) {
      return true;
    }
    // view=lg is the classic original-message page. It has none of the thread wrappers above.
    return isFullMessageView();
  }
  function isOffTargetSurface(el) {
    if (!el || !el.closest) return false;
    // Gmail mounts the open conversation inside .nH.bkK. That pane is the reading
    // surface, so thread messages there stay scannable. Compose, search, and nav stay excluded.
    if (inOpenThreadMail(el)) return false;
    return !!el.closest(
      'form[role="search"], [role="search"], input[name="q"], textarea, ' +
        '[contenteditable="true"], [g_editable="true"], div.Am.Al, div.editable, ' +
        '[contenteditable="true"] .gmail_signature, [g_editable="true"] .gmail_signature, ' +
        '[aria-label="New Message"], [aria-label^="Message Body"], [aria-label^="Message body"], ' +
        '[aria-label="Message Body"], [aria-label="Message body"], ' +
        '[role="dialog"], [role="navigation"], nav, aside, ' +
        '[role="textbox"][g_editable="true"], [role="textbox"][aria-label="Message Body"], ' +
        '[role="textbox"][aria-label="Message body"], .nH.Hd, ' +
        '.nH.oy8, .aeN, .bkK, .dw, #compose-dialog, #reply-editor, #chat-box'
    );
  }
  function isIntendedMailSurface(el) {
    if (!el) return false;
    if (el.id === 'ss-intel-bar' || (el.closest && el.closest('#ss-intel-bar, #ss-hwy-c411-panel, #ss-hwy-c411-set-wrap, #ss-ss-callout, #ss-mc-lookup-pop, #ss-mc-lookup-btn, .ss-fast-tip, .ss-conn-tip'))) {
      return true;
    }
    if (isOffTargetSurface(el)) return false;
    if (el.closest && el.closest('tr.zA')) return false;
    if (el.closest && el.closest('.gmail_signature')) return false;
    if (
      el.closest &&
      (el.closest('h2.hP, h2[data-thread-perm-id], h2[data-legacy-thread-id]') ||
        el.closest('.h7') ||
        el.closest('div.kv') ||
        el.closest('.adn') ||
        el.closest('.gs') ||
        el.closest('[data-legacy-message-id]') ||
        el.closest('.ii.gt') ||
        el.closest('div.a3s') ||
        el.closest('.iA.g6'))
    ) {
      return true;
    }
    // The original-message page is the reading surface even though it has no .adn/.a3s wrapper.
    // Without this, a painted bar is treated as stray and removed after the body is marked scanned.
    return isFullMessageView();
  }
  function sweepStrayUi() {
    if (scrollBusy()) {
      scrollScanNeeded = true;
      return;
    }
    var sel = '.hwy-mc-wrap, .ss-rate-wrap, .ss-intel-msg, .ss-intel-card, mark.ss-eq-hi, tr.ss-intel-tr, .ss-intel-host';
    var nodes = document.querySelectorAll(sel);
    var i;
    for (i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!n || n.id === 'ss-intel-bar' || (n.closest && n.closest('#ss-intel-bar, #ss-mc-lookup-pop'))) continue;
      if (inComposeOrSignature(n)) continue;
      if (
        isIntendedMailSurface(n) &&
        !(
          n.closest &&
          n.closest('[contenteditable="true"], [g_editable="true"], #compose-dialog, #reply-editor') &&
          !(n.closest('#ss-mc-lookup-pop, #ss-hwy-c411-panel, #ss-intel-bar'))
        )
      ) {
        continue;
      }
      try {
        if (n.classList && n.classList.contains('hwy-mc-wrap')) {
          try {
            stripChips(n);
          } catch (eS) {}
          unwrapToText(n);
        } else if (n.classList && (n.classList.contains('ss-rate-wrap') || (n.matches && n.matches('mark.ss-eq-hi')))) {
          unwrapToText(n);
        } else {
          dropNode(n);
        }
      } catch (eDrop) {}
    }
  }
  function isShown(el) {
    if (!el || !el.getBoundingClientRect) return false;
    var memo = memoTask();
    if (!memo.shown) memo.shown = new Map();
    if (memo.shown.has(el)) return memo.shown.get(el);
    var ok = true;
    if (el.hidden || (el.closest && el.closest('[hidden], [aria-hidden="true"]'))) ok = false;
    else {
      var r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) ok = false;
      else {
        try {
          var st = window.getComputedStyle(el);
          if (st.display === 'none' || st.visibility === 'hidden') ok = false;
        } catch (e) {}
      }
    }
    memo.shown.set(el, ok);
    return ok;
  }
  // openThreadRoot and gmailThreadId walk the page and force layout. They are called many times
  // per scan, so each answer is kept until the current task ends (Gmail cannot change the page
  // in the middle of our task, and our own wrapping never adds or removes a thread).
  var taskMemo = null;
  function memoTask() {
    if (!taskMemo) {
      taskMemo = { root: undefined, tids: new Map(), shown: new Map(), ign: new Map(), msgs: new Map(), view: new Map(), cut: new Map(), fullMcs: null };
      var clear = function () {
        taskMemo = null;
      };
      if (typeof queueMicrotask === 'function') queueMicrotask(clear);
      else Promise.resolve().then(clear);
    }
    return taskMemo;
  }
  function openThreadRoot() {
    var memo = memoTask();
    if (memo.root === undefined || (memo.root && !memo.root.isConnected)) memo.root = findOpenThreadRoot();
    return memo.root;
  }
  var THREAD_SUBJ_SEL = 'h2.hP, h2[data-thread-perm-id], h2[data-legacy-thread-id]';
  function threadSubjectIn(root) {
    if (!root || !root.querySelector) return null;
    return root.querySelector(THREAD_SUBJ_SEL);
  }
  function threadSubjectEl() {
    var list = document.querySelectorAll(THREAD_SUBJ_SEL);
    var i;
    var hidden = null;
    for (i = 0; i < list.length; i++) {
      if (inInboxList(list[i])) continue;
      if (isShown(list[i])) return list[i];
      if (!hidden) hidden = list[i];
    }
    var main = document.querySelector('[role="main"]');
    if (!main) return null;
    var heads = main.querySelectorAll('h2');
    for (i = 0; i < heads.length; i++) {
      if (inInboxList(heads[i])) continue;
      if (heads[i].closest && heads[i].closest('tr.zA, [role="dialog"], [contenteditable="true"]')) continue;
      if (isShown(heads[i])) return heads[i];
    }
    return null;
  }
  function paneHasNoConversation() {
    var scope = document.querySelector('[role="main"]') || document.body;
    if (!scope || !scope.querySelectorAll) return false;
    var nodes = scope.querySelectorAll('div, span, td');
    var i;
    for (i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!n) continue;
      var text = '';
      try {
        text = String(n.textContent || '');
      } catch (eTxt) {
        continue;
      }
      if (text.length > 64) continue;
      if (!/^\s*No conversations selected\.?\s*$/i.test(text)) continue;
      if (isShown(n)) return true;
    }
    return false;
  }
  function threadRootHidden(root) {
    if (!root || !root.isConnected) return true;
    if (!isShown(root)) return true;
    try {
      if (Number(window.getComputedStyle(root).opacity) === 0) return true;
    } catch (eOp) {}
    return false;
  }
  function threadAnchorGone(root) {
    if (paneHasNoConversation()) return true;
    if (threadRootHidden(root)) return true;
    if (root.hidden || (root.closest && root.closest('[hidden], [aria-hidden="true"]'))) return true;
    if (!root.getBoundingClientRect) return true;
    var r = root.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return true;
    return false;
  }
  // Closing the reading pane can hide the thread with visibility/opacity and leave its
  // layout box in place. That does not change the hash or the pane size, so the bar has
  // to be cleared from the close mutation itself.
  function dropBarIfThreadClosed() {
    if (isPaused() || isFullMessageView()) return false;
    if (!document.getElementById('ss-intel-bar') && !threadIntelBars().length) return false;
    var root = sumGeo && sumGeo.root;
    if ((root && threadAnchorGone(root)) || paneHasNoConversation()) {
      dropClosedThreadBars();
      return true;
    }
    return false;
  }
  function mutationMayCloseThread(m) {
    if (!m) return false;
    if (m.type === 'attributes') return true;
    var j;
    if (m.addedNodes) {
      for (j = 0; j < m.addedNodes.length; j++) {
        var added = m.addedNodes[j];
        if (!added) continue;
        var text = '';
        try {
          text = String(added.textContent || '');
        } catch (eAdd) {}
        if (text.length <= 64 && /No conversations selected/i.test(text)) return true;
      }
    }
    if (m.removedNodes && m.removedNodes.length) {
      for (j = 0; j < m.removedNodes.length; j++) {
        var gone = m.removedNodes[j];
        if (!gone || gone.nodeType !== 1) continue;
        if (gone.id === 'ss-intel-bar' || isOurUiNode(gone)) continue;
        if (gone.matches && gone.matches('.nH.a98, .nH.bkK, h2.hP, .adn, .a3s, [data-legacy-message-id]')) return true;
        if (gone.querySelector && gone.querySelector('h2.hP, .adn, div.a3s, [data-legacy-message-id]')) return true;
      }
    }
    return false;
  }
  function dropClosedThreadBars() {
    dropNode(document.getElementById('ss-intel-bar'));
    dropThreadIntelBars();
    if (sumGeo) {
      sumGeo.root = null;
      sumGeo.subj = null;
      sumGeo.pane = null;
      sumGeo.dy = null;
    }
  }
  function threadHasMessages(n) {
    return !!(
      n &&
      n.querySelector &&
      (n.querySelector('.h7') ||
        n.querySelector('.adn') ||
        n.querySelector('div.kv .iA.g6') ||
        n.querySelector('.gs div.a3s, .gs .iA.g6, [data-legacy-message-id] div.a3s, [data-message-id] div.a3s, div.a3s'))
    );
  }
  function climbThreadRoot(start) {
    var n = start;
    var best = null;
    while (n && n !== document.body) {
      if (n.getAttribute && n.getAttribute('role') === 'main') {
        if (!best && threadHasMessages(n)) best = n;
        break;
      }
      if (isOffTargetSurface(n) && n !== start) break;
      if (threadHasMessages(n)) best = n;
      var listRows = n.querySelectorAll && n.querySelectorAll('tr.zA');
      if (listRows && listRows.length > 1) break;
      var other = n.querySelectorAll && n.querySelectorAll(THREAD_SUBJ_SEL);
      if (other && other.length > 1) break;
      n = n.parentElement;
    }
    return best;
  }
  function findOpenThreadRoot() {
    if (isFullMessageView()) return document.body || document.documentElement;
    var h2 = threadSubjectEl();
    var root = null;
    if (h2) {
      root = climbThreadRoot(h2.parentElement) || h2.closest('.nH.a98') || h2.closest('.nH.ao8') || h2.parentElement;
    }
    if (!root || !threadHasMessages(root)) {
      var main = document.querySelector('[role="main"]') || document.body;
      var bodies = main.querySelectorAll('div.a3s, div.ii.gt');
      var i;
      for (i = 0; i < bodies.length; i++) {
        if (inInboxList(bodies[i]) || isOffTargetSurface(bodies[i]) || !isShown(bodies[i])) continue;
        root = climbThreadRoot(bodies[i]) || bodies[i].parentElement;
        break;
      }
    }
    if (root && isOffTargetSurface(root) && !threadHasMessages(root)) return null;
    if (threadAnchorGone(root)) return null;
    return root || null;
  }
  function mailSearchHasFullMessage(search) {
    var q = String(search || '');
    return /(?:^|[?&])view=lg(?:&|$)/.test(q) || /(?:^|[?&])permmsgid=/.test(q);
  }
  function parentMailWindowReadable() {
    if (window === window.top) return false;
    try {
      void window.top.location.href;
      void window.top.document;
      return true;
    } catch (eTop) {
      return false;
    }
  }
  function isFullMessageView() {
    var host = String(location.hostname || '');
    var mailHost = /mail\.google\.com/i.test(host);
    // view=lg can render the message in a sandboxed srcdoc/about:blank frame.
    // That frame has no hostname, the parent cannot read it, and the frame must paint itself.
    var framedBlank = window !== window.top && !host;
    if (!mailHost && !framedBlank) return false;
    // A same-origin parent harvests this frame and paints the bar. Painting here too
    // would duplicate it. A sandboxed frame cannot be read by the parent, so it paints itself.
    if (parentMailWindowReadable()) return false;
    if (mailHost && mailSearchHasFullMessage(location.search)) return true;
    if (window === window.top) return false;
    try {
      if (mailSearchHasFullMessage(window.top.location.search)) return true;
    } catch (eParent) {}
    return !document.querySelector('tr.zA, h2.hP, [role="main"]');
  }
  function watchFullMessageFrames() {
    if (!mailSearchHasFullMessage(location.search) && window === window.top && !isFullMessageView()) return;
    var frames = document.querySelectorAll('iframe');
    var i;
    for (i = 0; i < frames.length; i++) {
      var frame = frames[i];
      if (!frame || frame.getAttribute('data-ss-frame') === '1') continue;
      frame.setAttribute('data-ss-frame', '1');
      frame.addEventListener('load', function () {
        kickScan();
      });
    }
  }
  function inComposeOrSignature(el) {
    if (!el || !el.closest) return false;
    return !!el.closest(
      '[contenteditable="true"], [g_editable="true"], .gmail_signature, [aria-label="New Message"], [aria-label="Message Body"], [aria-label="Message body"], #compose-dialog, #reply-editor, div.Am.Al'
    );
  }
  function hwyPageUrl(mc) {
    var st = mcStore[mc];
    var id = st && st.hwy && st.hwy.id;
    if (id) return 'https://highway.com/broker/carriers/' + encodeURIComponent(id);
    return SEARCH_URL + encodeURIComponent(mc);
  }
  // Failed Highway results ("Lookup failed", "Sign in") are not cached, so retry them after the
  // same 2 minute window the caches use for login and error results.
  var HWY_RETRY_MS = 2 * 60 * 1000;
  function ensureMc(mc) {
    if (!mcStore[mc]) mcStore[mc] = { hwy: null, fg: null, subs: [], _hwyGen: 0 };
    var st = mcStore[mc];
    if (isPaused()) return st;
    var hwyOn = srcOn('hwy');
    if (hwyOn && !st.hwy) {
      var hit = getCached(mc);
      if (hit) st.hwy = hit;
    } else if (hwyOn && st.hwy && !inflight[mc] && !hwyExtrasInflight[mc]) {
      var better = betterCachedHwy(mc, st.hwy);
      if (better) {
        st.hwy = better;
        schedulePaintBar();
      }
    }
    if (hwyOn && st.hwy && st.hwy.id && !st.hwy.login && cacheNeedsHwyExtras(st.hwy)) {
      loadHwyExtras(mc, st.hwy.id, st.hwy);
    }
    var c411On = srcOn('c411');
    if (c411On && !st.fg) {
      var fgHit = getC411Cached(mc);
      if (fgHit && !fgHit.login && !fgHit.error) st.fg = fgHit;
    }
    if (
      hwyOn &&
      st._gotHwy &&
      st._hwyDoneAt &&
      !inflight[mc] &&
      hwyNeedsRetry(st.hwy) &&
      Date.now() - st._hwyDoneAt >= HWY_RETRY_MS
    ) {
      st._gotHwy = false;
    }
    if (hwyOn && !st._gotHwy) {
      st._gotHwy = true;
      var gen = st._hwyGen || 0;
      lookupMc(mc).then(function (info) {
        st._hwyDoneAt = Date.now();
        if ((st._hwyGen || 0) !== gen) return;
        if (info && info.login && st.hwy && !st.hwy.login) return;
        if (info && info.nocache && st.hwy && st.hwy.assessment && !st.hwy.login) return;
        st.hwy = info || st.hwy || {};
        notifyMc(mc);
      });
    }
    if (c411On && !st._gotFg) {
      st._gotFg = true;
      lookupC411(mc).then(function (fg) {
        if (st.fg && !st.fg.login && !st.fg.error && fg && (fg.login || fg.error)) return;
        st.fg = fg || st.fg || { error: true };
        notifyMc(mc);
      });
    }
    return st;
  }
  // Another tab saved Highway data: if this tab shows a failed or half-loaded carrier that the
  // cache now has in full, use it right away instead of waiting for the 2 minute retry.
  var hwyAdoptTimer = 0;
  function adoptCachedHwySoon() {
    if (hwyAdoptTimer) return;
    hwyAdoptTimer = setTimeout(function () {
      hwyAdoptTimer = 0;
      if (document.hidden || isPaused() || !srcOn('hwy')) return;
      var k;
      for (k in mcStore) {
        var st = mcStore[k];
        if (!st || !st.hwy || inflight[k] || hwyExtrasInflight[k]) continue;
        var better = betterCachedHwy(k, st.hwy);
        if (better) {
          st.hwy = better;
          try {
            notifyMc(k);
          } catch (e) {}
        }
      }
    }, 1500);
  }
  // What the cache has that this tab's copy lacks: a good record after our lookup failed, or
  // Highway parts (detail, safety, connections, insurance) another tab finished.
  function betterCachedHwy(mc, cur) {
    var weakFail = hwyNeedsRetry(cur);
    var weakParts = !weakFail && cur.id && cacheNeedsHwyExtras(cur);
    if (!weakFail && !weakParts) return null;
    var hit = getCached(mc);
    if (!hit || hit === cur || hwyNeedsRetry(hit)) return null;
    if (weakFail) return hit;
    if (hit.id !== cur.id) return null;
    var merged = mergeHwyParts(cur, hit);
    return merged.xd !== cur.xd ? merged : null;
  }
  function hwyNeedsRetry(hwy) {
    if (!hwy) return true;
    if (hwy.login || hwy.nocache) return true;
    var a = String(hwy.assessment || '').toLowerCase();
    if (!a || a.indexOf('lookup') >= 0) return true;
    return false;
  }
  function relookupHwy(mc) {
    var st = mcStore[mc] || (mcStore[mc] = { hwy: null, fg: null, subs: [], _hwyGen: 0 });
    st._hwyGen = (st._hwyGen || 0) + 1;
    var gen = st._hwyGen;
    st._gotHwy = true;
    st.hwy = null;
    notifyMc(mc);
    lookupMc(mc, true).then(function (info) {
      st._hwyDoneAt = Date.now();
      if ((st._hwyGen || 0) !== gen) return;
      st.hwy = info || {};
      notifyMc(mc);
    });
  }
  function openHighway(mc) {
    var st = mcStore[mc];
    if (!st || hwyNeedsRetry(st.hwy)) relookupHwy(mc);
    window.open(hwyPageUrl(mc), '_blank', 'noopener');
  }
  var barPaintQueued = false;
  var barPaintTimer = 0;
  var lastBarPaintAt = 0;
  function cancelPaintBar() {
    barPaintQueued = false;
    if (barPaintTimer) {
      clearTimeout(barPaintTimer);
      barPaintTimer = 0;
    }
  }
  function schedulePaintBar() {
    if (isPaused()) return;
    // Background tab: skip. kickScan repaints when the tab is shown again.
    if (document.hidden) return;
    if (scrollBusy()) {
      scrollScanNeeded = true;
      return;
    }
    if (barPaintQueued) return;
    barPaintQueued = true;
    var done = false;
    var kick = function () {
      if (done) return;
      done = true;
      barPaintQueued = false;
      barPaintTimer = 0;
      if (document.hidden || isPaused()) return;
      lastBarPaintAt = Date.now();
      paintBar();
    };
    // Coalesce Highway/Carrier411 bursts on long threads so each reply does not
    // rebuild every per-email card. First paint stays on the next frame.
    var burst = Date.now() - lastBarPaintAt < 240;
    if (!burst && typeof requestAnimationFrame === 'function') requestAnimationFrame(kick);
    barPaintTimer = setTimeout(kick, burst ? 180 : 48);
  }
  // When Highway says carrier MC X has DOT D, and D was wrapped as an MC in the same email
  // (for example "Acme 3456789 MC ... MC 123456"), unwrap D. Uses data already loaded.
  function unwrapDotTwins(mc, st) {
    var d = st && st.hwy && st.hwy.dot ? normMc(st.hwy.dot) : '';
    if (!d || d === mc) return false;
    var twinHost = openThreadRoot() || document;
    var list = twinHost.querySelectorAll('.hwy-mc-wrap[data-hwy-mc="' + d + '"]');
    var changed = false;
    var i;
    for (i = 0; i < list.length; i++) {
      var w = list[i];
      var scope = messageRoot(w) || w.parentNode;
      if (!scope) continue;
      var same = scope.querySelector && scope.querySelector('.hwy-mc-wrap[data-hwy-mc="' + mc + '"]');
      if (!same && !new RegExp('(^|[^0-9])0*' + mc + '(?![0-9])').test(String(scope.textContent || ''))) continue;
      try {
        stripChips(w);
      } catch (eStrip) {}
      unwrapToText(w);
      changed = true;
    }
    return changed;
  }
  function notifyMc(mc) {
    if (isPaused()) return;
    var st = mcStore[mc];
    if (!st) return;
    try {
      if (unwrapDotTwins(mc, st)) schedulePaintBar();
    } catch (eTwin) {}
    (st.subs || []).forEach(function (fn) {
      try {
        fn();
      } catch (e) {}
    });
    schedulePaintBar();
  }
  function messageRoot(node) {
    if (!node || !node.closest) return null;
    return (
      node.closest('.h7') ||
      node.closest('div.kv') ||
      node.closest('.adn') ||
      node.closest('.adf') ||
      node.closest('.gs') ||
      node.closest('[data-legacy-message-id]')
    );
  }
  function inInboxList(el) {
    return !!(el && el.closest && el.closest('tr.zA'));
  }
  function skipScanNode(el) {
    return !el || inInboxList(el) || isOffTargetSurface(el);
  }
  function messageBodyBox(msg) {
    if (!msg || !msg.querySelector) return msg;
    return (
      msg.querySelector('div.a3s') ||
      msg.querySelector('div.ii.gt') ||
      msg.querySelector('.iA.g6') ||
      msg
    );
  }
  function messageFromAddr(msg) {
    if (!msg || !msg.querySelector) return '';
    var em = msg.querySelector('.gE span.gD[email], span.gD[email], span[email].g2, [email].gD');
    if (em) {
      var v = em.getAttribute('email') || em.getAttribute('data-hovercard-id') || '';
      if (v.indexOf('@') >= 0) return v;
    }
    var go = msg.querySelector('.gE span.go, span.go');
    if (go && /@/.test(go.textContent || '')) return go.textContent;
    return '';
  }
  function emailsInMessage(msg, unquotedOnly) {
    var box =
      (msg &&
        msg.querySelector &&
        (msg.querySelector('div.a3s') || msg.querySelector('div.ii.gt'))) ||
      msg;
    if (!box) return [];
    var found = [];
    function add(v) {
      var e = normEmail(v);
      if (!e || found.indexOf(e) >= 0 || isSkipCarrierAddr(e)) return;
      found.push(e);
    }
    var links = box.querySelectorAll ? box.querySelectorAll('a[href^="mailto:"]') : [];
    var i;
    for (i = 0; i < links.length; i++) {
      if (
        unquotedOnly &&
        links[i].closest &&
        links[i].closest('.gmail_quote, .gmail_extra, .gmail_attr')
      ) {
        continue;
      }
      add((links[i].getAttribute('href') || '').replace(/^mailto:/i, ''));
    }
    var text = '';
    if (unquotedOnly && box.querySelector) {
      var walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null);
      while (text.length < 8000 && walker.nextNode()) {
        var p = walker.currentNode.parentElement;
        if (p && p.closest && p.closest('.gmail_quote, .gmail_extra, .gmail_attr')) continue;
        text += walker.currentNode.nodeValue + ' ';
      }
    } else {
      text = textCap(box, 8000);
    }
    var plain = text.match(/[a-z0-9._%+\-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || [];
    for (i = 0; i < plain.length; i++) add(plain[i]);
    return found;
  }
  function collectMessageCarrierAddrs(node) {
    var msg = messageRoot(node);
    var out = [];
    function push(v) {
      var e = normEmail(v);
      if (!e || isSkipCarrierAddr(e) || out.indexOf(e) >= 0) return;
      out.push(e);
    }
    if (msg) {
      push(messageFromAddr(msg));
      var unq = emailsInMessage(msg, true);
      var all = emailsInMessage(msg, false);
      var i;
      for (i = 0; i < unq.length; i++) push(unq[i]);
      for (i = 0; i < all.length; i++) push(all[i]);
    }
    return out;
  }
  function threadCarrierAddr(wrap) {
    var cands = collectMessageCarrierAddrs(wrap);
    return cands[0] || '';
  }
  function gmailHeaderFromNode(node) {
    return messageFromAddr(messageRoot(node) || node);
  }
  // Inline chips ("Next to MC") were removed in 2026.50.1.1. Kept as a safe no-op cleanup for
  // the places that unwrap an MC.
  function stripChips(wrap) {
    if (!wrap || !wrap.querySelector) return;
    var badges = wrap.querySelector('.hwy-mc-badges');
    if (badges && badges.parentNode) badges.parentNode.removeChild(badges);
  }
  function wrapsInOpenMail(root) {
    var out = [];
    var seenNode = [];
    function addAll(host) {
      if (!host || !host.querySelectorAll) return;
      var list = host.querySelectorAll('.hwy-mc-wrap');
      var i;
      for (i = 0; i < list.length; i++) {
        if (seenNode.indexOf(list[i]) >= 0) continue;
        seenNode.push(list[i]);
        out.push(list[i]);
      }
    }
    if (!root) return out;
    addAll(threadSubjectIn(root));
    var msgs = expandedMessages(root);
    var j;
    for (j = 0; j < msgs.length; j++) addAll(msgs[j]);
    return out;
  }
  // Bar size 1 S / 2 M (default) / 3 L, saved per display mode (2.20).
  var BAR_ZOOM = { 1: 0.75, 2: 0.87, 3: 1 };
  function barSizeValue() {
    var s = loadSettings();
    var n = Number(summaryMode() ? s.barSize : s.barSizeEmail);
    return n === 1 || n === 2 ? n : 3;
  }
  function applyBarSize() {
    var de = document.documentElement;
    if (!de || !de.style) return;
    var z = String(BAR_ZOOM[barSizeValue()]);
    if (de.style.getPropertyValue('--ss-bar-zoom') !== z) de.style.setProperty('--ss-bar-zoom', z);
  }
  function setBarSize(n) {
    var s = loadSettings();
    s[summaryMode() ? 'barSize' : 'barSizeEmail'] = n === 1 || n === 2 ? n : 3;
    saveSettings(s);
    applyBarSize();
    try {
      renderPanelLists();
    } catch (eBs) {}
    schedulePaintBar();
  }

  function syncModeClass() {
    try {
      applyBarSize();
    } catch (eBz) {}
    var on = summaryMode() && !isPaused();
    var de = document.documentElement;
    if (de && de.classList.contains('ss-mode-sum') !== on) de.classList.toggle('ss-mode-sum', on);
  }
  function applyUiMode() {
    syncModeClass();
    if (isPaused()) return;
    // Summary mode may show one thread bar or per-email bars. paintBar keeps the
    // right set. Dropping every per-email bar here rebuilt the whole 54-message
    // thread on each scan.
    if (!summaryMode()) dropNode(document.getElementById('ss-intel-bar'));
    schedulePaintBar();
    try {
      if (lookupMcNum) paintMcLookupBar();
    } catch (eLu) {}
  }
  function setDisplayMode(v) {
    var s = loadSettings();
    var want = v === 'summary' ? 'summary' : 'email';
    if ((s.display === 'summary' ? 'summary' : 'email') === want) return;
    s.display = want;
    saveSettings(s);
    try {
      applyUiMode();
    } catch (e) {}
    try {
      refreshPanel();
    } catch (e2) {}
  }
  function makeWrap(fullMatch, mc, opts) {
    opts = opts || {};
    var wrap = el('span', 'hwy-mc-wrap');
    wrap.setAttribute('data-hwy-mc', mc);
    if (opts.quoted) wrap.setAttribute('data-ss-quoted', '1');

    var a = el('span', 'hwy-mc-link', fullMatch);
    bindHoverTip(a, 'Copy MC');
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      clipText(copyMcText(mc));
      flashCopied(a, 'Copy MC');
    });
    wrap.appendChild(a);
    wrap._ssHeaderFrom = function () {
      return gmailHeaderFromNode(wrap);
    };
    ensureMc(mc);
    return wrap;
  }

  function riskClass(st, fromAddr) {
    if (!st) return 'ss-warn';
    var hwy = srcOn('hwy') ? st.hwy || {} : {};
    var fg = srcOn('c411') ? st.fg || {} : {};
    if (!srcOn('hwy')) return fg.hasFg ? 'ss-risk' : fg.ok ? 'ss-ok' : 'ss-warn';
    if (hwy.dnu || isDnuStatus(hwy.connStatus)) return 'ss-risk';
    var a = String(hwy.assessment || '').toLowerCase();
    if (a.indexOf('fail') >= 0 && a.indexOf('lookup') < 0) return 'ss-risk';
    if (hwy.alerts > 0) return 'ss-risk';
    if (fg && fg.hasFg) return 'ss-risk';
    if (fg && fg.loss && extrasOn('c411', ['loss'])) return 'ss-risk';
    var db = extrasOn('hwy', ['domain']) ? domainBadgeFor(fromAddr, hwy) : domainBadge(fromAddr, hwy.emails || []);
    if (db && db.cls === 'hwy-mc-fail') return 'ss-risk';
    if (a.indexOf('partial') >= 0 || connKind(hwy.connStatus) !== 'connected') return 'ss-warn';
    if (a === 'pass' && (!srcOn('c411') || (fg && fg.ok && !fg.hasFg))) return 'ss-ok';
    return 'ss-warn';
  }

  function dropNode(n) {
    if (n && n.parentNode) n.parentNode.removeChild(n);
  }
  function clearIntel(root) {
    var host = root && root.querySelectorAll ? root : document;
    host.querySelectorAll('.ss-intel-msg').forEach(function (n) {
      if (n.closest && n.closest('#ss-mc-lookup-pop, #ss-hwy-c411-panel')) return;
      dropNode(n);
    });
    host.querySelectorAll('tr.ss-intel-tr, .ss-intel-host').forEach(function (n) {
      if (n.closest && n.closest('#ss-mc-lookup-pop, #ss-hwy-c411-panel')) return;
      dropNode(n);
    });
  }
  function textCap(node, max) {
    max = max || 2500;
    if (!node) return '';
    var t = '';
    function walk(n) {
      if (!n || t.length >= max) return;
      if (n.nodeType === 3) {
        if (n.nodeValue) t += n.nodeValue;
        return;
      }
      if (n.nodeType !== 1) return;
      var cls = n.className ? String(n.className) : '';
      if (/gmail_quote|gmail_extra|gmail_attr|hwy-mc-wrap|ss-rate-wrap|ss-intel/.test(cls)) return;
      var tag = n.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT') return;
      var kids = n.childNodes;
      var i;
      for (i = 0; i < kids.length; i++) walk(kids[i]);
    }
    walk(node);
    return t.length > max ? t.slice(0, max) : t;
  }
  function isExpandedMsg(msg) {
    if (!msg || !msg.querySelector) return false;
    var body = msg.querySelector('div.a3s, div.ii.gt');
    if (body && isShown(body)) return true;
    if (msg.classList && (msg.classList.contains('kv') || msg.classList.contains('kQ'))) return false;
    return false;
  }
  var MSG_NODE_SEL = '.h7, div.kv, .adn.ads, .gs, [data-legacy-message-id], [data-message-id]';
  function isThreadMessageEl(el) {
    if (!el || !el.matches || inInboxList(el)) return false;
    if (el.matches('.h7, div.kv, .adn.ads')) return true;
    if (!el.matches('.gs, [data-legacy-message-id], [data-message-id]')) return false;
    return !!(
      el.querySelector &&
      el.querySelector('div.a3s, div.ii.gt, .iA.g6, span.gD, [email], tr.acZ')
    );
  }
  function collectThreadMessages(root) {
    if (!root || !root.querySelectorAll) return [];
    var memo = memoTask();
    if (memo.msgs && memo.msgs.has(root)) return memo.msgs.get(root).slice();
    var raw = root.querySelectorAll(MSG_NODE_SEL);
    var out = [];
    var i;
    for (i = 0; i < raw.length; i++) {
      var eln = raw[i];
      if (!isThreadMessageEl(eln)) continue;
      var nested = false;
      var p = eln.parentElement;
      while (p && p !== root) {
        if (isThreadMessageEl(p)) {
          nested = true;
          break;
        }
        p = p.parentElement;
      }
      if (!nested) out.push(eln);
    }
    if (!out.length && (root === document.body || isFullMessageView())) {
      out.push(root);
    }
    if (!out.length) {
      var bodies = root.querySelectorAll('div.a3s');
      for (i = 0; i < bodies.length; i++) {
        var body = bodies[i];
        if (inInboxList(body) || isOffTargetSurface(body)) continue;
        var host =
          (body.closest &&
            (body.closest('[data-legacy-message-id]') ||
              body.closest('[data-message-id]') ||
              body.closest('.adn') ||
              body.closest('.gs') ||
              body.closest('.h7') ||
              body.closest('div.kv'))) ||
          body.parentElement;
        if (host && out.indexOf(host) < 0) out.push(host);
      }
    }
    if (memo.msgs) memo.msgs.set(root, out);
    return out.slice();
  }
  function expandedMessages(root) {
    if (!root || !root.querySelectorAll) return [];
    var out = [];
    var list = collectThreadMessages(root);
    var i;
    for (i = 0; i < list.length; i++) {
      if (isExpandedMsg(list[i])) out.push(list[i]);
    }
    if (out.length) return out;
    if (list.length) return [list[list.length - 1]];
    return out;
  }
  function clampMsgDepth(n) {
    n = Math.round(Number(n));
    if (!isFinite(n)) return 10;
    if (n < 10) return 10;
    if (n > 90) return 90;
    return n;
  }
  function messageWindowDepth() {
    var s = loadSettings();
    return clampMsgDepth(s && s.msgDepth);
  }
  function threadMessageNodes(root) {
    if (!root || !root.querySelectorAll) return [];
    var list = collectThreadMessages(root);
    var n = list.length;
    var depth = messageWindowDepth();
    var start = n > depth ? n - depth : 0;
    var out = [];
    function consider(msg) {
      if (!msg || out.indexOf(msg) >= 0) return;
      if (inInboxList(msg)) return;
      if (msg.classList && msg.classList.contains('kv')) {
        if (
          !(
            msg.querySelector &&
            (msg.querySelector('.iA.g6') || msg.querySelector('[email], span.gD'))
          )
        ) {
          return;
        }
      }
      out.push(msg);
    }
    var i;
    for (i = 0; i < start; i++) {
      if (isExpandedMsg(list[i])) consider(list[i]);
    }
    for (i = start; i < n; i++) consider(list[i]);
    return out;
  }
  var viewMap = typeof WeakMap === 'function' ? new WeakMap() : null;
  var viewStamp = 0;
  function msgInViewport(msg) {
    if (!msg || !msg.getBoundingClientRect) return false;
    if (viewMap && viewMap.has(msg)) {
      var cached = viewMap.get(msg);
      if (cached && cached.stamp === viewStamp) return cached.hit;
    }
    var r = msg.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    var hit = r.bottom > -80 && r.top < vh + 80 && r.height > 0;
    if (viewMap) viewMap.set(msg, { stamp: viewStamp, hit: hit });
    return hit;
  }
  function hotMessages(root) {
    var exp = expandedMessages(root);
    var all = threadMessageNodes(root);
    var pick = [];
    var seen = [];
    function add(m) {
      if (!m || seen.indexOf(m) >= 0) return;
      seen.push(m);
      pick.push(m);
    }
    var i;
    if (exp.length) add(exp[exp.length - 1]);
    else if (all.length) add(all[all.length - 1]);
    for (i = 0; i < exp.length; i++) {
      if (msgInViewport(exp[i])) add(exp[i]);
    }
    return pick;
  }
  function collapsedSnippetBox(msg) {
    if (!msg || !msg.querySelector) return null;
    return msg.querySelector('.iA.g6') || msg.querySelector('.g6') || null;
  }
  function collapsedSnippetText(msg) {
    var snip = collapsedSnippetBox(msg);
    if (!snip) return '';
    try {
      return textCap(snip, 1200);
    } catch (eSnip) {
      return '';
    }
  }
  function collapsedHasMc(msg) {
    if (!msg || isExpandedMsg(msg)) return false;
    var t = collapsedSnippetText(msg);
    return MC_TEST.test(t) || MC_AFTER_TEST.test(t);
  }
  function collapsedHasRate(msg) {
    if (!msg || isExpandedMsg(msg)) return false;
    var t = collapsedSnippetText(msg);
    if (findRateMatches(t).length) return true;
    return bareRateInText(t) != null;
  }
  function threadScanMessages(root) {
    var hot = hotMessages(root);
    var exp = expandedMessages(root);
    var i;
    for (i = 0; i < exp.length; i++) {
      if (hot.indexOf(exp[i]) >= 0) continue;
      if (exp[i].querySelector && exp[i].querySelector('.hwy-mc-wrap, .ss-intel-msg, [data-ss-scanned="1"]')) {
        hot.push(exp[i]);
      }
    }
    var all = threadMessageNodes(root);
    for (i = 0; i < all.length; i++) {
      if (hot.indexOf(all[i]) >= 0) continue;
      if (isExpandedMsg(all[i])) continue;
      if (
        (all[i].querySelector && all[i].querySelector('.hwy-mc-wrap, .ss-intel-msg, .ss-rate-wrap')) ||
        collapsedHasMc(all[i]) ||
        collapsedHasRate(all[i])
      ) {
        hot.push(all[i]);
      }
    }
    return hot;
  }
  function nodeInScanMessages(node, msgs) {
    if (!node || !msgs || !msgs.length) return true;
    var msg =
      (node.closest &&
        (node.closest('.h7') || node.closest('div.kv') || node.closest('.adn'))) ||
      null;
    if (!msg && node.classList && node.classList.contains('hP')) return true;
    if (!msg) return false;
    return msgs.indexOf(msg) >= 0;
  }
  var idleQueue = [];
  var idleHandle = 0;
  function cancelIdleDrain() {
    if (!idleHandle) return;
    try {
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idleHandle);
    } catch (e1) {}
    try {
      clearTimeout(idleHandle);
    } catch (e2) {}
    idleHandle = 0;
  }
  function enqueueIdleMsg(msg, front) {
    if (!msg || !msg.isConnected) return;
    if (!front && msg.getAttribute && msg.getAttribute('data-ss-scanned') === '1') return;
    if (idleQueue.indexOf(msg) >= 0) return;
    if (front) idleQueue.unshift(msg);
    else idleQueue.push(msg);
    scheduleIdleDrain();
  }
  function scheduleIdleDrain() {
    if (isPaused() || idleHandle || !idleQueue.length || document.hidden) return;
    if (scrollBusy()) {
      scrollScanNeeded = true;
      return;
    }
    idleHandle = setTimeout(function () {
      idleHandle = 0;
      drainIdleScan();
    }, 90);
  }
  var idlePaintBatch = 0;
  function drainIdleScan() {
    if (isPaused()) {
      idleQueue = [];
      idlePaintBatch = 0;
      return;
    }
    if (document.hidden) return;
    if (scrollBusy()) {
      scrollScanNeeded = true;
      return;
    }
    if (scanning) {
      scheduleIdleDrain();
      return;
    }
    var budget = 4;
    var did = 0;
    scanning = true;
    try {
      obs.disconnect();
      while (idleQueue.length && did < budget) {
        var msg = idleQueue.shift();
        if (!msg || !msg.isConnected) continue;
        if (msg.getAttribute && msg.getAttribute('data-ss-scanned') === '1') continue;
        processOneMessage(msg);
        did++;
      }
    } catch (eIdle) {
    } finally {
      scanning = false;
      armObserver();
    }
    if (!did) {
      if (idlePaintBatch) {
        idlePaintBatch = 0;
        applyUiMode();
      }
      return;
    }
    idlePaintBatch += did;
    if (!idleQueue.length || idlePaintBatch >= 12) {
      idlePaintBatch = 0;
      applyUiMode();
    }
    if (idleQueue.length) scheduleIdleDrain();
  }
  function processOneMessage(msg) {
    if (!msg || skipScanNode(msg)) return;
    var scopes = [];
    function add(node) {
      if (!node) return;
      if (skipScanNode(node)) return;
      if (node.closest && node.closest('tr.zA, .ss-intel-msg, #ss-intel-bar, .hwy-mc-wrap, mark.ss-eq-hi')) return;
      if (scopes.indexOf(node) >= 0) return;
      scopes.push(node);
    }
    if (isFullMessageView() && (msg === document.body || !msg.querySelector('div.a3s, div.ii.gt, .iA.g6'))) {
      processScope(msg);
      wrapRatesInScope(msg);
      if (msg.setAttribute) msg.setAttribute('data-ss-scanned', '1');
      return;
    }
    if (msg.querySelectorAll) {
      var bodies = msg.querySelectorAll('div.a3s, div.ii.gt');
      var b;
      for (b = 0; b < bodies.length; b++) {
        if (!isShown(bodies[b])) continue;
        add(bodies[b]);
      }
      if (!isExpandedMsg(msg)) {
        var snip = collapsedSnippetBox(msg);
        if (snip) add(snip);
      }
    }
    if (!scopes.length) {
      var probe = messageBodyBox(msg) || msg;
      var probeText = '';
      try {
        probeText = unquotedMessageText(probe);
      } catch (eProbe) {}
      if (MC_TEST.test(probeText) || MC_AFTER_TEST.test(probeText)) add(probe);
    }
    var i;
    for (i = 0; i < scopes.length; i++) processScope(scopes[i]);
    for (i = 0; i < scopes.length; i++) wrapRatesInScope(scopes[i]);
    for (i = 0; i < scopes.length; i++) {
      var q = firstQuotedBody(scopes[i]);
      if (!q || scopes.indexOf(q) >= 0) continue;
      processScope(q);
      wrapRatesInScope(q);
    }
    if (msg.setAttribute) msg.setAttribute('data-ss-scanned', '1');
    scanGen++;
  }
  function headerColCount(acz) {
    if (!acz) return 4;
    var n = 0;
    var i;
    var cells = acz.children;
    for (i = 0; i < cells.length; i++) {
      var cell = cells[i];
      var tag = cell.tagName;
      if (tag !== 'TD' && tag !== 'TH') continue;
      n += Number(cell.colSpan) || 1;
    }
    return n || 4;
  }
  function messageHeaderHost(msg) {
    if (!msg || !msg.querySelector) return null;
    var acz = msg.querySelector('tr.acZ');
    var table =
      (acz && acz.closest && acz.closest('table')) ||
      msg.querySelector('.gE table.cf.gJ') ||
      msg.querySelector('table.cf.gJ');
    if (table) {
      if (!acz) acz = table.querySelector('tr.acZ') || table.querySelector('tbody > tr, tr');
      var cols = headerColCount(acz);
      var tr = table.querySelector('tr.ss-intel-tr');
      if (!tr) {
        tr = document.createElement('tr');
        tr.className = 'ss-intel-tr';
        var td = document.createElement('td');
        td.colSpan = cols;
        tr.appendChild(td);
        var parent = (acz && acz.parentNode) || table.tBodies[0] || table;
        if (acz && acz.nextSibling) parent.insertBefore(tr, acz.nextSibling);
        else parent.appendChild(tr);
      } else if (tr.firstChild) {
        tr.firstChild.colSpan = cols;
      }
      var host = tr.firstChild;
      try {
        var winW = window.innerWidth || 0;
        var prevW = Number(host && host.getAttribute('data-ss-w')) || 0;
        var needPad =
          host &&
          host.style &&
          (!host.style.getPropertyValue('--ss-time-pad') || Math.abs(winW - prevW) > 24);
        if (needPad) {
          var alignEl =
            (acz &&
              (acz.querySelector('[aria-label*="More message" i]') ||
                acz.querySelector('td.gH.acX'))) ||
            table;
          var tableRight = table.getBoundingClientRect().right;
          var alignRight = alignEl.getBoundingClientRect().right;
          var pad = Math.round(tableRight - alignRight);
          if (pad < 0 || pad > 80) pad = 0;
          host.style.setProperty('--ss-time-pad', pad + 'px');
          host.setAttribute('data-ss-w', String(winW));
        }
      } catch (ePad) {}
      return host;
    }
    return msg.querySelector('.gE') || msg.querySelector('tr.acZ') || msg;
  }
  function wrapIsQuoted(w) {
    if (!w) return false;
    if (w.getAttribute && w.getAttribute('data-ss-quoted') === '1') return true;
    return inQuoted(w);
  }
  var mcsMsgMemo = typeof WeakMap === 'function' ? new WeakMap() : null;
  function mcsInMessage(msg, unquotedOnly) {
    var seen = {};
    var out = [];
    if (!msg || !msg.querySelectorAll) return out;
    if (mcsMsgMemo) {
      var cached = mcsMsgMemo.get(msg);
      if (cached && cached.gen === scanGen && cached.unq === !!unquotedOnly) return cached.mcs.slice();
    }
    msg.querySelectorAll('.hwy-mc-wrap[data-hwy-mc]').forEach(function (w) {
      var mc = w.getAttribute('data-hwy-mc');
      if (!mc || seen[mc] || shouldIgnore(mc)) return;
      if (w.closest && w.closest('.iA.g6') && snippetMsgCutOff(msg, mc)) return;
      if (unquotedOnly && wrapIsQuoted(w)) return;
      seen[mc] = true;
      out.push(mc);
    });
    if (mcsMsgMemo) mcsMsgMemo.set(msg, { gen: scanGen, unq: !!unquotedOnly, mcs: out.slice() });
    return out;
  }
  function emailsFromAttr(el) {
    var out = [];
    function add(v) {
      var e = normEmail(v);
      if (!e || out.indexOf(e) >= 0) return;
      out.push(e);
    }
    if (!el) return out;
    var nodes = el.querySelectorAll ? el.querySelectorAll('[email], a[href^="mailto:"]') : [];
    var i;
    for (i = 0; i < nodes.length; i++) {
      add(nodes[i].getAttribute('email') || (nodes[i].getAttribute('href') || '').replace(/^mailto:/i, ''));
    }
    var plain = String(el.textContent || '').match(/[a-z0-9._%+\-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || [];
    for (i = 0; i < plain.length; i++) add(plain[i]);
    return out;
  }
  function attrEmailForNode(node) {
    var q = node && node.closest && node.closest('.gmail_quote, .gmail_extra, blockquote');
    while (q) {
      var attr =
        (q.querySelector && (q.querySelector(':scope > .gmail_attr') || q.querySelector('.gmail_attr'))) ||
        null;
      var emails = emailsFromAttr(attr);
      if (emails.length) return emails[0];
      q = q.parentElement && q.parentElement.closest && q.parentElement.closest('.gmail_quote, .gmail_extra, blockquote');
    }
    return '';
  }
  function messageRecipientAddrs(msg) {
    var from = normEmail(messageFromAddr(msg));
    var out = [];
    if (!msg || !msg.querySelectorAll) return out;
    var nodes = msg.querySelectorAll('.gE [email], .hb [email], span.g2[email], span.gD[email]');
    var i;
    for (i = 0; i < nodes.length; i++) {
      var e = normEmail(nodes[i].getAttribute('email') || nodes[i].getAttribute('data-hovercard-id') || '');
      if (!e || e === from || out.indexOf(e) >= 0) continue;
      out.push(e);
    }
    return out;
  }
  function nonTeamRecipients(msg) {
    var recips = [];
    var list = messageRecipientAddrs(msg);
    var i;
    for (i = 0; i < list.length; i++) {
      if (isSelfOrCoworkerAddr(list[i]) || isBoardOrSystemAddr(list[i])) continue;
      recips.push(list[i]);
    }
    return recips;
  }

  function firstQuoteBlock(root) {
    if (!root || !root.querySelector) return null;
    try {
      var direct = root.querySelector(
        ':scope > .gmail_quote, :scope > .gmail_extra, :scope > blockquote.gmail_quote'
      );
      if (direct) return direct;
    } catch (eQ) {}
    return root.querySelector('.gmail_quote, .gmail_extra, blockquote.gmail_quote');
  }
  function firstQuotedBody(root) {
    var q = firstQuoteBlock(root);
    if (!q) return null;
    var kids = q.children || [];
    var i;
    for (i = 0; i < kids.length; i++) {
      var el = kids[i];
      var cls = String(el.className || '');
      if (/gmail_attr/.test(cls)) continue;
      var tag = el.tagName || '';
      if (tag === 'BLOCKQUOTE' || /gmail_quote|gmail_extra/.test(cls)) return el;
    }
    return q;
  }
  function firstQuoteAuthor(msg) {
    var box = messageBodyBox(msg);
    var q = firstQuoteBlock(box);
    if (!q) return '';
    var attr =
      (q.querySelector && q.querySelector('.gmail_attr')) ||
      null;
    if (!attr) {
      var prev = q.previousElementSibling;
      if (prev && /(^|\s)gmail_attr(\s|$)/.test(prev.className || '')) attr = prev;
    }
    var who = addrFromQuoteAttr(attr) || quoteAuthorAddr(q);
    if (who && isSkipCarrierAddr(who)) return '';
    return who;
  }
  function quotedMcsFromMessage(msg) {
    var seen = {};
    var out = [];
    function add(mc) {
      if (!mc || seen[mc] || shouldIgnore(mc)) return;
      seen[mc] = true;
      out.push(mc);
    }
    if (!msg || !msg.querySelectorAll) return out;
    msg.querySelectorAll('.hwy-mc-wrap[data-hwy-mc]').forEach(function (w) {
      if (!wrapIsQuoted(w)) return;
      add(w.getAttribute('data-hwy-mc'));
    });
    if (out.length) return out;
    var q = firstQuotedBody(messageBodyBox(msg));
    if (!q) return out;
    var t = joinedTextOf(q, 2500);
    var hits = findMcMatchesJoined(t.slice(0, 2500));
    var h;
    for (h = 0; h < hits.length; h++) add(hits[h].mc);
    return out;
  }
  function assignedMcsForTeamMessage(msg, tid) {
    var quoted = quotedMcsFromMessage(msg);
    if (quoted.length) return quoted;
    var author = firstQuoteAuthor(msg);
    if (author) {
      var fromQuote = assignedMcsForAddr(author, tid);
      if (fromQuote.length) return fromQuote;
    }
    var recips = nonTeamRecipients(msg);
    if (recips.length === 1) return assignedMcsForAddr(recips[0], tid);
    var extra = [];
    var i;
    for (i = 0; i < recips.length; i++) {
      extra = extra.concat(assignedMcsForAddr(recips[i], tid));
    }
    return uniqMcs(extra);
  }
  var cutEpoch = 0;
  var cutSeen = -1;
  var cutFull = null;
  var cutMemo = {};
  function bumpCutEpoch() {
    cutEpoch++;
    cutFull = null;
    cutMemo = {};
  }
  function expandedMcList() {
    if (cutSeen === cutEpoch && cutFull) return cutFull;
    var full = loadIgnoreList().slice();
    var sawExpanded = false;
    var root = openThreadRoot();
    var bodies = root && root.querySelectorAll ? root.querySelectorAll('div.a3s') : [];
    for (var b = 0; b < bodies.length; b++) {
      if (!isShown(bodies[b])) continue;
      sawExpanded = true;
      var hits = findMcMatchesJoined(unquotedMessageText(bodies[b]));
      for (var h = 0; h < hits.length; h++) if (hits[h].mc) full.push(normMc(hits[h].mc));
      var bw = bodies[b].querySelectorAll('.hwy-mc-wrap[data-hwy-mc]');
      for (var x = 0; x < bw.length; x++) {
        if (inQuoted(bw[x])) continue;
        full.push(normMc(bw[x].getAttribute('data-hwy-mc')));
      }
    }
    cutSeen = cutEpoch;
    cutFull = { full: full, sawExpanded: sawExpanded };
    cutMemo = {};
    return cutFull;
  }
  function snippetIsCutOff(sb, mc) {
    try {
      if (!sb) return false;
      var t = String(sb.textContent || '');
      var n = normMc(mc);
      if (!n) return false;
      var key = n + '\n' + t;
      if (cutSeen === cutEpoch && Object.prototype.hasOwnProperty.call(cutMemo, key)) return cutMemo[key];
      var at = t.lastIndexOf(n);
      var cut = false;
      if (at >= 0 && /^[\s\u2026.]*$/.test(t.slice(at + n.length))) {
        var info = expandedMcList();
        var i;
        for (i = 0; i < info.full.length; i++) {
          if (info.full[i] && info.full[i].length > n.length && info.full[i].indexOf(n) === 0) {
            cut = true;
            break;
          }
        }
        // No expanded email yet: hold the snippet MC until the full number can be checked.
        if (!cut && !info.sawExpanded) cut = true;
      }
      if (cutSeen !== cutEpoch) expandedMcList();
      cutMemo[key] = cut;
      return cut;
    } catch (eCut) {
      return false;
    }
  }
  function snippetMsgCutOff(msg, mc) {
    if (!msg || !msg.querySelector || isExpandedMsg(msg)) return false;
    return snippetIsCutOff(msg.querySelector('.iA.g6'), mc);
  }
  // Unwrap an inline badge already placed in a cut-off collapsed preview (e.g. by an older version).
  function unwrapCutSnippetBadges(root) {
    try {
      if (!root || !root.querySelectorAll) return;
      var ws = root.querySelectorAll('.iA.g6 .hwy-mc-wrap[data-hwy-mc]');
      for (var i = 0; i < ws.length; i++) {
        var w = ws[i];
        var sb = w.closest('.iA.g6');
        if (!snippetIsCutOff(sb, w.getAttribute('data-hwy-mc'))) continue;
        var parent = w.parentNode;
        while (w.firstChild) parent.insertBefore(w.firstChild, w);
        parent.removeChild(w);
        if (parent.normalize) parent.normalize();
      }
    } catch (eUn) {}
  }
  function threadCutSnippetMc(mc) {
    try {
      var root = openThreadRoot();
      if (!root || !root.querySelectorAll) return false;
      var sbs = root.querySelectorAll('.iA.g6');
      for (var i = 0; i < sbs.length; i++) {
        var msg = messageRoot(sbs[i]);
        if (msg && isExpandedMsg(msg)) continue;
        if (snippetIsCutOff(sbs[i], mc)) return true;
      }
      return false;
    } catch (eT) {
      return false;
    }
  }
  function mcsFromMessageText(msg) {
    var box = messageBodyBox(msg);
    var txt = unquotedMessageText(box);
    var hits = findMcMatchesJoined(txt);
    var out = [];
    var i;
    for (i = 0; i < hits.length; i++) {
      if (!hits[i].mc || out.indexOf(hits[i].mc) >= 0) continue;
      if (snippetMsgCutOff(msg, hits[i].mc)) continue;
      out.push(hits[i].mc);
    }
    return out;
  }
  var scanGen = 1;
  var mcMemo = typeof WeakMap === 'function' ? new WeakMap() : null;
  var learnGen = -1;
  var learnRoot = null;
  function barMcsForMessage(msg) {
    if (mcMemo && msg) {
      var hit = mcMemo.get(msg);
      if (hit && hit.gen === scanGen) return hit.mcs.slice();
    }
    var from = messageFromAddr(msg);
    var own = mcsInMessage(msg, true);
    if (!own.length) own = mcsFromMessageText(msg);
    var tid = gmailThreadId(openThreadRoot() || msg);
    var mcs = isSelfOrCoworkerAddr(from)
      ? uniqMcs(own.concat(assignedMcsForTeamMessage(msg, tid)))
      : uniqMcs(own.concat(assignedMcsForAddr(from, tid)).concat(quotedMcsFromMessage(msg)));
    if (mcMemo && msg) mcMemo.set(msg, { gen: scanGen, mcs: mcs.slice() });
    return mcs;
  }
  function learnMcsFromThread(root) {
    if (!root || !root.querySelectorAll) return;
    if (learnGen === scanGen && learnRoot === root) return;
    learnGen = scanGen;
    learnRoot = root;
    var tid = gmailThreadId(root);
    if (!tid) return;
    var fromUnquoted = {};
    var fromQuoted = {};
    function addMap(map, addr, mc) {
      var e = normEmail(addr);
      if (!e || isSkipCarrierAddr(e) || !mc || shouldIgnore(mc)) return;
      if (!map[e]) map[e] = [];
      if (map[e].indexOf(mc) < 0) map[e].push(mc);
    }
    var msgs = threadScanMessages(root);
    var i;
    for (i = 0; i < msgs.length; i++) {
      var msg = msgs[i];
      var from = messageFromAddr(msg);
      var unq = mcsInMessage(msg, true);
      var u;
      for (u = 0; u < unq.length; u++) addMap(fromUnquoted, from, unq[u]);
      if (from && !unq.length) {
        var lbox = msg.querySelector('div.a3s') || msg.querySelector('div.ii.gt') || msg;
        var ltxt = unquotedMessageText(lbox);
        var hits = findMcMatchesJoined(ltxt);
        for (u = 0; u < hits.length; u++) {
          if (snippetMsgCutOff(msg, hits[u].mc)) continue;
          addMap(fromUnquoted, from, hits[u].mc);
        }
      }
      var quotedMcs = quotedMcsFromMessage(msg);
      var quoteWho = firstQuoteAuthor(msg);
      if (quoteWho) {
        for (u = 0; u < quotedMcs.length; u++) addMap(fromQuoted, quoteWho, quotedMcs[u]);
      }
      if (isSelfOrCoworkerAddr(from) && unq.length) {
        var recips = nonTeamRecipients(msg);
        if (recips.length === 1) {
          for (u = 0; u < unq.length; u++) addMap(fromUnquoted, recips[0], unq[u]);
        } else if (quoteWho && quotedMcs.length) {
          for (u = 0; u < quotedMcs.length; u++) addMap(fromUnquoted, quoteWho, quotedMcs[u]);
        }
      }
    }
    var wraps = root.querySelectorAll('.hwy-mc-wrap[data-hwy-mc]');
    for (i = 0; i < wraps.length; i++) {
      var w = wraps[i];
      if (!wrapIsQuoted(w)) continue;
      var mc = w.getAttribute('data-hwy-mc');
      var who = attrEmailForNode(w);
      if (who) addMap(fromQuoted, who, mc);
    }
    Object.keys(fromQuoted).forEach(function (e) {
      if (!fromUnquoted[e]) rememberAddrMc(e, fromQuoted[e], tid);
    });
    Object.keys(fromUnquoted).forEach(function (e) {
      rememberAddrMc(e, fromUnquoted[e], tid);
    });
  }
  function svgEl(name, attrs) {
    var n = document.createElementNS('http://www.w3.org/2000/svg', name);
    var k;
    for (k in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]);
    }
    return n;
  }
  function mailIcoEl() {
    var svg = svgEl('svg', {
      viewBox: '0 0 24 24',
      width: '16',
      height: '16',
      class: 'ss-fail-mail-ico'
    });
    var g = svgEl('g', { transform: 'translate(1.4,3) scale(0.0414)' });
    g.appendChild(
      svgEl('path', {
        fill: '#fff',
        stroke: '#9B1B30',
        'stroke-width': '22',
        'stroke-linejoin': 'round',
        d:
          'M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4c0-26.5-21.5-48-48-48H48zM0 176V384c0 35.3 28.7 64 64 64H448c35.3 0 64-28.7 64-64V176L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z'
      })
    );
    svg.appendChild(g);
    return svg;
  }
  function tapEl(el) {
    if (!el) return false;
    try {
      el.focus();
    } catch (e) {}
    try {
      el.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true, view: window, button: 0 }));
      el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window, button: 0 }));
      el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, view: window, button: 0 }));
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, button: 0 }));
    } catch (e2) {}
    try {
      el.click();
    } catch (e3) {}
    return true;
  }
  function findReplyForMessage(msg) {
    if (!msg || !msg.querySelectorAll) return null;
    var host =
      (msg.closest && (msg.closest('.h7') || msg.closest('div.kv') || msg.closest('.adn') || msg.closest('.adf'))) ||
      msg;
    if (!host.querySelectorAll) host = msg;
    var allBtn = null;
    var replyBtn = null;
    var nodes = host.querySelectorAll('[aria-label]');
    var i;
    for (i = 0; i < nodes.length; i++) {
      var lab = String(nodes[i].getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
      if (/^reply to all$/i.test(lab)) allBtn = nodes[i];
      else if (/^reply$/i.test(lab)) replyBtn = nodes[i];
    }
    return allBtn || replyBtn;
  }
  function fillGmailCompose(text, tries) {
    tries = tries || 0;
    if (tries > 20) return;
    var box =
      document.querySelector('div[aria-label="Message Body"]') ||
      document.querySelector('div[aria-label="Message body"]') ||
      document.querySelector('div.Am.Al[contenteditable="true"]') ||
      document.querySelector('div.editable[contenteditable="true"]') ||
      document.querySelector('div[contenteditable="true"][g_editable="true"]');
    if (!box) {
      setTimeout(function () {
        fillGmailCompose(text, tries + 1);
      }, 140);
      return;
    }
    if (tries < 3) {
      setTimeout(function () {
        fillGmailCompose(text, tries + 1);
      }, 140);
      return;
    }
    if (box.getAttribute && box.getAttribute('data-ss-fail-filled') === '1') return;
    function prependFail() {
      var n = document.createElement('div');
      text.split('\n').forEach(function (line, i) {
        if (i) n.appendChild(document.createElement('br'));
        n.appendChild(document.createTextNode(line));
      });
      var sig = box.querySelector(
        '.gmail_signature, .gmail_signature_prefix, .gmail_quote, blockquote.gmail_quote'
      );
      if (sig) box.insertBefore(n, sig);
      else box.insertBefore(n, box.firstChild);
      var gap = document.createElement('div');
      gap.appendChild(document.createElement('br'));
      if (n.nextSibling) box.insertBefore(gap, n.nextSibling);
      else box.appendChild(gap);
    }
    try {
      if (box.setAttribute) box.setAttribute('data-ss-fail-filled', '1');
      box.focus();
      var range = document.createRange();
      range.selectNodeContents(box);
      range.collapse(true);
      var sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
      var okIns = false;
      try {
        okIns = !!(document.execCommand && document.execCommand('insertText', false, text + '\n\n'));
      } catch (eIns) {}
      if (!okIns || box.textContent.indexOf('Best regards,') < 0) prependFail();
    } catch (e) {
      try {
        prependFail();
      } catch (e2) {}
    }
    if (box.textContent.indexOf('Best regards,') < 0 && tries < 20) {
      box.removeAttribute('data-ss-fail-filled');
      setTimeout(function () {
        fillGmailCompose(text, tries + 1);
      }, 140);
    }
  }
  function openHwyFailDraft(msg) {
    msg = messageRoot(msg) || msg;
    var btn = findReplyForMessage(msg);
    tapEl(btn);
    fillGmailCompose(HWY_FAIL_REPLY, 0);
  }
  function copyIconBtn(hoverLabel) {
    var tip = hoverLabel || 'Copy';
    var b = el('button', 'ss-copy-btn');
    b.type = 'button';
    b.setAttribute('aria-label', tip);
    b._ssTip = tip;
    var svg = svgEl('svg', {
      viewBox: '0 0 24 24',
      width: '14',
      height: '14',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    });
    svg.appendChild(
      svgEl('rect', { x: '8', y: '8', width: '13', height: '13', rx: '2' })
    );
    svg.appendChild(
      svgEl('path', { d: 'M16 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2' })
    );
    b.appendChild(svg);
    bindHoverTip(b, tip);
    return b;
  }
  function flashCopyBtn(btn, hoverLabel) {
    if (!btn) return;
    btn.classList.add('ss-copied');
    flashCopied(btn, hoverLabel || btn._ssTip || 'Copy');
    setTimeout(function () {
      btn.classList.remove('ss-copied');
    }, 1400);
  }
  function copyCarrierToClipboard(name, mc, dot, btn, mcList) {
    clipText(carrierClipboardText(name, mc, dot, mcList));
    flashCopyBtn(btn, 'Copy Carrier + MC/DOT');
  }
  // Summary bar domain check: most recent sender in the open thread who is not you or your team
  // (isSelfOrCoworkerAddr / myGmailAddr; no fixed team domains) and not a load board / system address.
  function latestOutsideSender(root) {
    if (!root || !root.querySelectorAll) return '';
    var sels = ['.h7, div.kv', '.adn'];
    var si;
    var i;
    for (si = 0; si < sels.length; si++) {
      var list = root.querySelectorAll(sels[si]);
      for (i = list.length - 1; i >= 0; i--) {
        if (inInboxList(list[i])) continue;
        var a = normEmail(messageFromAddr(list[i]));
        if (a && !isSkipCarrierAddr(a)) return a;
      }
      if (list.length) break;
    }
    return '';
  }
  function sumSenderTip(title, addr) {
    // The next tooltip line is the checked address itself (domainTipText puts it first).
    var head = 'Checked the latest outside sender in this thread:';
    if (title && typeof title === 'object' && title.lines) {
      return { plain: head + '\n' + (title.plain || ''), lines: [{ text: head }].concat(title.lines) };
    }
    return head + ' ' + addr + (title ? '\n' + title : '');
  }
  function buildMsgCard(msg, mc, rateAmt, withMin, sumFrom) {
    var st = ensureMc(mc);
    var wrapForMc = msg.querySelector('.hwy-mc-wrap[data-hwy-mc="' + mc + '"]');
    // Summary bar: check the latest outside sender in the thread; otherwise the old per-message pick.
    var fromAddr = sumFrom || threadCarrierAddr(wrapForMc || msg);
    var card = el('div', 'ss-intel-card ' + riskClass(st, fromAddr));
    card.setAttribute('data-ss-mc', mc);
    var head = el('span', 'ss-intel-row');
    var name = carrierDisplayName(mc, st) || 'MC ' + mc;
    if (withMin) head.appendChild(minimizeBtn());
    var nameEl = el('span', 'ss-intel-name', name);
    nameEl.setAttribute('data-ss-full-name', name);
    bindHoverTip(nameEl, name);
    head.appendChild(nameEl);
    var copyBtn = copyIconBtn('Copy Carrier + MC/DOT');
    copyBtn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      var cur = ensureMc(mc);
      copyCarrierToClipboard(
        carrierDisplayName(mc, cur) || 'MC ' + mc,
        mc,
        cur.hwy && cur.hwy.dot,
        copyBtn,
        cur.hwy && cur.hwy.mcList
      );
    });
    head.appendChild(copyBtn);
    head.appendChild(el('span', 'ss-intel-sep', '\u00b7'));
    head.appendChild(el('span', 'ss-intel-mc', 'MC ' + mc));
    var mcCopy = copyIconBtn('Copy MC');
    mcCopy.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      clipText(copyMcText(mc));
      flashCopyBtn(mcCopy, 'Copy MC');
    });
    head.appendChild(mcCopy);
    var phone = st.hwy && st.hwy.phone;
    if (phone) {
      head.appendChild(el('span', 'ss-intel-sep', '\u00b7'));
      var phA = el('a', 'ss-intel-phone', phone);
      phA.setAttribute('href', 'tel:+1' + String(phone).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''));
      phA.addEventListener('click', function (ev) {
        ev.stopPropagation();
      });
      phA.addEventListener('mousedown', function (ev) {
        ev.stopPropagation();
      });
      head.appendChild(phA);
      var phoneMark = phoneMatchMark(st);
      if (phoneMark) head.appendChild(phoneMark);
    }
    // $ amount only when this carrier has a bid (rate found in the email); no placeholder otherwise.
    if (rateAmt != null) {
      head.appendChild(el('span', 'ss-intel-sep', '\u00b7'));
      var rateEl = el('span', 'ss-intel-rate', formatUsdAmount(rateAmt));
      rateEl.setAttribute('data-ss-rate', String(rateAmt));
      bindRateHi(rateEl, msg, rateAmt);
      head.appendChild(rateEl);
      var rateCopy = copyIconBtn('Copy MC and Rate');
      rateCopy.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        clipText(copyMcRateText(mc, rateAmt));
        flashCopyBtn(rateCopy, 'Copy MC and Rate');
      });
      head.appendChild(rateCopy);
    }
    if (st.hwy && (st.hwy.dnu || isDnuStatus(st.hwy.connStatus)) && st.hwy.dnuNote) {
      head.appendChild(el('span', 'ss-intel-note', dnuTip(st.hwy)));
    }
    card.appendChild(head);
    var pills = el('span', 'ss-intel-pills');
    var hwyHit = el('span', 'hwy-mc-hit');
    hwyHit.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest('.ss-fail-mail')) return;
      ev.preventDefault();
      ev.stopPropagation();
      openHighway(mc);
    });
    paintHwyPills(hwyHit, st, fromAddr, false, msg, mc, !!sumFrom);
    if (srcOn('hwy')) pills.appendChild(hwyHit);
    var c411Hit = el('span', 'hwy-c411-hit');
    c411Hit.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest('a[data-ss-auth-age]')) return;
      ev.preventDefault();
      ev.stopPropagation();
      markC411Clicked(mc);
      var fgSt = mcStore[mc];
      var challenged = !!(fgSt && fgSt.fg && (fgSt.fg.challenge || fgSt.fg.error));
      if (fgSt && (!fgSt.fg || fgSt.fg.login || fgSt.fg.error)) {
        fgSt._gotFg = false;
        fgSt.fg = null;
        try {
          notifyMc(mc);
        } catch (eLoad) {}
        ensureMc(mc);
      }
      if (!challenged) window.open(C411_URL + encodeURIComponent(docketFromMc(mc)), '_blank', 'noopener,noreferrer');
    });
    paintC411Pills(c411Hit, st, mc, false);
    if (srcOn('c411')) pills.appendChild(c411Hit);
    card.appendChild(pills);
    if (shareIconOn()) card.appendChild(shareSnapshotBtn(mc, msg, fromAddr));
    return card;
  }
  function shareIconBtn() {
    var b = el('button', 'ss-share-btn');
    b.type = 'button';
    b.setAttribute('aria-label', 'Copy image');
    var svg = svgEl('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
    svg.appendChild(svgEl('path', { d: 'M12 3v12' }));
    svg.appendChild(svgEl('path', { d: 'M8 7l4-4 4 4' }));
    svg.appendChild(svgEl('path', { d: 'M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6' }));
    b.appendChild(svg);
    bindHoverTip(b, 'Copy image. Alt-click or Shift-click to save.');
    return b;
  }
  function snapshotDot(st) {
    var hwyDot = st && st.hwy && st.hwy.dot ? digits(st.hwy.dot) : '';
    if (hwyDot) return hwyDot;
    return st && st.fg && st.fg.dot ? digits(st.fg.dot) : '';
  }
  function snapshotDomainLine(db) {
    if (!db || !db.text) return '';
    var t = String(db.text);
    if (t === 'Domain') return 'Domain: Match';
    if (/^Domain\b/.test(t)) return t;
    return 'Domain: ' + t;
  }
  function snapshotLines(mc, msg, fromAddr) {
    var st = ensureMc(mc);
    var hwy = (st && st.hwy) || {};
    var fg = (st && st.fg) || {};
    var lines = [
      carrierDisplayName(mc, st) || 'MC ' + mc,
      'MC ' + mc
    ];
    var dot = snapshotDot(st);
    if (dot) lines.push('DOT ' + dot);
    if (hwy.phone) lines.push(String(hwy.phone));
    if (srcOn('hwy')) {
      lines.push('Highway: ' + (hwy.assessment || (hwy.login ? 'Sign in' : 'Pending')));
      if (hwy.fleet != null && hwy.fleet !== '') lines.push('Units: ' + hwy.fleet);
      lines.push('Safety: ' + (hwy.safety == null || hwy.safety === '' ? '?' : formatSafety(hwy.safety)));
      lines.push('Connection: ' + (connKind(hwy.connStatus) === 'connected' ? 'Connected' : 'Not connected'));
      var domainLine = snapshotDomainLine(domainBadgeFor(fromAddr || '', hwy));
      if (domainLine) lines.push(domainLine);
    }
    if (srcOn('c411')) {
      var fgText = 'Pending';
      if (fg.login) fgText = 'Sign in';
      else if (fg.error) fgText = 'Retry';
      else if (fg.hasFg) fgText = 'FreightGuard' + (fg.date ? ' ' + fg.date : '');
      else if (fg.ok) fgText = 'No FG';
      lines.push('Carrier411: ' + fgText);
    }
    return lines;
  }
  function snapRoundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function snapPillStyle(cls) {
    cls = String(cls || '');
    if (/\bss-fgbad\b/.test(cls)) return { bg: '#b3433a', fg: '#fff', bd: '#b3433a', h: 24, fs: 13, fw: '800', pad: 11 };
    if (/\bss-verdict\b/.test(cls) && /\bhwy-mc-pass\b/.test(cls)) return { bg: '#2e7d4f', fg: '#fff', bd: '#2e7d4f', h: 24, fs: 13, fw: '800', pad: 11, upper: true };
    if (/\bss-verdict\b/.test(cls) && /\bhwy-mc-fail\b/.test(cls)) return { bg: '#b3433a', fg: '#fff', bd: '#b3433a', h: 24, fs: 13, fw: '800', pad: 11, upper: true };
    if (/\bss-verdict\b/.test(cls) && /\bhwy-mc-partial\b/.test(cls)) return { bg: '#c98a1a', fg: '#fff', bd: '#c98a1a', h: 24, fs: 13, fw: '800', pad: 11, upper: true };
    if (/\bss-fgok\b/.test(cls)) return { bg: '#e3f1e8', fg: '#2e7d4f', bd: '#c3e0cc', h: 18, fs: 11, fw: '500', pad: 7 };
    if (/\bhwy-mc-dnu\b/.test(cls)) return { bg: '#f6e3e0', fg: '#9c3a33', bd: '#ecd0cb', h: 20, fs: 12, fw: '800', pad: 8 };
    if (/\bhwy-mc-fail\b|\bhwy-mc-units-low\b|\bhwy-mc-noconn\b|\bhwy-mc-fg\b/.test(cls)) return { bg: '#f6e3e0', fg: '#9c3a33', bd: '#ecd0cb', h: 20, fs: 12, fw: '700', pad: 8 };
    if (/\bhwy-mc-basic-mid\b|\bhwy-mc-unmatch\b|\bhwy-mc-conn\b/.test(cls)) return { bg: '#fbf0da', fg: '#9a6712', bd: '#f0dcaf', h: 20, fs: 12, fw: '700', pad: 8 };
    if (/\bhwy-mc-wait\b/.test(cls)) return { bg: '#f1f3f4', fg: '#5f6368', bd: '#e3e6e8', h: 20, fs: 12, fw: '700', pad: 8 };
    return { bg: '#e3f1e8', fg: '#2e7d4f', bd: '#c3e0cc', h: 20, fs: 12, fw: '700', pad: 8 };
  }
  function collectSnapshotChips(mc, msg, fromAddr) {
    var st = ensureMc(mc);
    var host = el('div', 'ss-intel-msg ss-v1-host');
    host.style.cssText = 'position:absolute;left:-12000px;top:0;visibility:hidden;pointer-events:none;';
    var card = el('div', 'ss-intel-card');
    var pills = el('span', 'ss-intel-pills');
    var hwyHit = el('span', 'hwy-mc-hit');
    var c411Hit = el('span', 'hwy-c411-hit');
    if (srcOn('hwy')) {
      paintHwyPills(hwyHit, st, fromAddr, false, msg, mc, false);
      pills.appendChild(hwyHit);
    }
    if (srcOn('c411')) {
      paintC411Pills(c411Hit, st, mc, false);
      pills.appendChild(c411Hit);
    }
    card.appendChild(pills);
    host.appendChild(card);
    document.body.appendChild(host);
    function readHit(hit) {
      var out = [];
      if (!hit) return out;
      var nodes = hit.querySelectorAll('.hwy-mc-pill');
      var i;
      for (i = 0; i < nodes.length; i++) {
        var p = nodes[i];
        var text = String(p.textContent || '').replace(/\s+/g, ' ').replace(/\s*▾\s*$/, '').trim();
        var cls = p.className || '';
        if (/^Retry$/i.test(text) || /^Sign in to Carrier411$/i.test(text)) {
          text = 'C411 N/A';
          cls = 'hwy-mc-pill hwy-mc-wait';
        }
        out.push({
          text: text,
          cls: cls,
          check: !!p.querySelector('.hwy-check'),
          x: !!p.querySelector('.hwy-x')
        });
      }
      return out;
    }
    var model = { hwy: srcOn('hwy') ? readHit(hwyHit) : [], c411: srcOn('c411') ? readHit(c411Hit) : [] };
    if (srcOn('c411') && !model.c411.length) {
      model.c411.push({ text: 'C411 N/A', cls: 'hwy-mc-pill hwy-mc-wait', check: false, x: false });
    }
    if (host.parentNode) host.parentNode.removeChild(host);
    return model;
  }
  var snapLogoImgs = {};
  function loadSnapLogo(src, cb) {
    var img = snapLogoImgs[src];
    if (img && img.complete) {
      cb(img.naturalWidth ? img : null);
      return;
    }
    if (!img) {
      img = new Image();
      snapLogoImgs[src] = img;
      img.src = src;
    }
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      cb(img.naturalWidth ? img : null);
    }
    img.addEventListener('load', finish);
    img.addEventListener('error', finish);
    if (img.complete) finish();
  }
  function withSnapLogos(cb) {
    var left = 2;
    var hwyImg = null;
    var c411Img = null;
    function one() {
      left -= 1;
      if (!left) cb(hwyImg, c411Img);
    }
    loadSnapLogo(HWY_LOGO, function (im) {
      hwyImg = im;
      one();
    });
    loadSnapLogo(C411_LOGO, function (im) {
      c411Img = im;
      one();
    });
  }
  function measureSnapPill(ctx, pill) {
    var stl = snapPillStyle(pill.cls);
    var label = stl.upper ? String(pill.text || '').toUpperCase() : String(pill.text || '');
    ctx.font = stl.fw + ' ' + stl.fs + 'px Roboto, Arial, sans-serif';
    var extra = pill.check || pill.x ? 16 : 0;
    return { w: Math.ceil(ctx.measureText(label).width) + stl.pad * 2 + extra, h: stl.h, stl: stl, label: label };
  }
  function drawSnapPill(ctx, pill, x, y) {
    var m = measureSnapPill(ctx, pill);
    snapRoundRect(ctx, x, y, m.w, m.h, m.h / 2);
    ctx.fillStyle = m.stl.bg;
    ctx.fill();
    ctx.strokeStyle = m.stl.bd;
    ctx.lineWidth = 1;
    ctx.stroke();
    var tx = x + m.stl.pad;
    if (pill.check || pill.x) {
      ctx.fillStyle = m.stl.fg;
      ctx.font = '700 11px Roboto, Arial, sans-serif';
      ctx.fillText(pill.check ? '✓' : '✕', tx, y + m.h / 2 + 4);
      tx += 14;
    }
    ctx.fillStyle = m.stl.fg;
    ctx.font = m.stl.fw + ' ' + m.stl.fs + 'px Roboto, Arial, sans-serif';
    ctx.fillText(m.label, tx, y + m.h / 2 + m.stl.fs / 2 - 1);
    return m.w;
  }
  function renderCarrierSnapshot(mc, msg, fromAddr, hwyImg, c411Img) {
    var st = ensureMc(mc);
    var name = carrierDisplayName(mc, st) || 'MC ' + mc;
    var mcLine = padMcLine(mc) || 'MC ' + mc;
    var dot = snapshotDot(st);
    var phone = st && st.hwy && st.hwy.phone ? String(st.hwy.phone) : '';
    var phoneMark = phoneMatchMark(st);
    var phoneMarkTxt = phoneMark ? phoneMark.textContent : '';
    var chips = collectSnapshotChips(mc, msg, fromAddr);
    var scale = 2;
    var pad = 14;
    var shadowPad = 10;
    var gap = 6;
    var logo = 16;
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext('2d');
    ctx.font = '800 16px Roboto, Arial, sans-serif';
    var nameW = Math.ceil(ctx.measureText(name).width);
    ctx.font = '800 12px Roboto, Arial, sans-serif';
    var mcW = Math.ceil(ctx.measureText(mcLine).width) + 14;
    var idW = mcW;
    if (dot) {
      ctx.font = '600 13px Roboto, Arial, sans-serif';
      idW += 10 + Math.ceil(ctx.measureText('DOT ' + dot).width);
    }
    ctx.font = '500 13px Roboto, Arial, sans-serif';
    var phoneW = phone ? Math.ceil(ctx.measureText(phone).width) : 0;
    if (phone && phoneMarkTxt) phoneW += 14;
    var phoneBeside = !!(phone && idW + 12 + phoneW <= Math.max(nameW, 280));
    if (phoneBeside) idW += 12 + phoneW;
    var chipW = 0;
    var chipH = 24;
    function addChipGroup(list, hasLogo) {
      if (!list.length && !hasLogo) return;
      if (chipW) chipW += 11;
      if (hasLogo) chipW += logo + gap;
      var i;
      for (i = 0; i < list.length; i++) {
        var m = measureSnapPill(ctx, list[i]);
        chipW += m.w + (i ? gap : 0);
        if (m.h > chipH) chipH = m.h;
      }
    }
    addChipGroup(chips.hwy, srcOn('hwy'));
    addChipGroup(chips.c411, srcOn('c411'));
    var innerW = Math.max(nameW, idW, chipW, phone && !phoneBeside ? phoneW : 0);
    var cardW = innerW + pad * 2;
    var yName = pad + 16;
    var yIds = yName + 20;
    var yPhone = phone && !phoneBeside ? yIds + 18 : yIds;
    var yChips = yPhone + 12;
    var cardH = yChips + chipH + pad;
    canvas.width = Math.round((cardW + shadowPad * 2) * scale);
    canvas.height = Math.round((cardH + shadowPad * 2) * scale);
    ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, cardW + shadowPad * 2, cardH + shadowPad * 2);
    ctx.save();
    ctx.shadowColor = 'rgba(60,64,67,0.18)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    snapRoundRect(ctx, shadowPad, shadowPad, cardW, cardH, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
    snapRoundRect(ctx, shadowPad + 0.5, shadowPad + 0.5, cardW - 1, cardH - 1, 14);
    ctx.strokeStyle = '#dadce0';
    ctx.lineWidth = 1;
    ctx.stroke();
    var x0 = shadowPad + pad;
    ctx.fillStyle = '#111111';
    ctx.font = '800 16px Roboto, Arial, sans-serif';
    ctx.fillText(name, x0, yName + shadowPad);
    var x = x0;
    var idY = yIds + shadowPad;
    snapRoundRect(ctx, x, idY - 14, mcW, 18, 9);
    ctx.fillStyle = '#e8f0fe';
    ctx.fill();
    ctx.fillStyle = '#0b57d0';
    ctx.font = '800 12px Roboto, Arial, sans-serif';
    ctx.fillText(mcLine, x + 7, idY);
    x += mcW;
    if (dot) {
      ctx.fillStyle = '#80868b';
      ctx.font = '500 13px Roboto, Arial, sans-serif';
      ctx.fillText('·', x + 4, idY);
      x += 12;
      ctx.fillStyle = '#3c4043';
      ctx.font = '600 13px Roboto, Arial, sans-serif';
      ctx.fillText('DOT ' + dot, x, idY);
      x += Math.ceil(ctx.measureText('DOT ' + dot).width);
    }
    if (phoneBeside) {
      ctx.fillStyle = '#80868b';
      ctx.font = '500 13px Roboto, Arial, sans-serif';
      ctx.fillText('·', x + 4, idY);
      ctx.fillStyle = '#202124';
      ctx.fillText(phone, x + 14, idY);
      if (phoneMarkTxt) {
        ctx.fillStyle = phoneMarkTxt === '\u2713' ? '#1a6d38' : '#b91c1c';
        ctx.font = '800 13px Roboto, Arial, sans-serif';
        ctx.fillText(phoneMarkTxt, x + 16 + Math.ceil(ctx.measureText(phone).width), idY);
      }
    } else if (phone) {
      ctx.fillStyle = '#5f6368';
      ctx.font = '500 12px Roboto, Arial, sans-serif';
      ctx.fillText(phone, x0, yPhone + shadowPad);
      if (phoneMarkTxt) {
        ctx.fillStyle = phoneMarkTxt === '\u2713' ? '#1a6d38' : '#b91c1c';
        ctx.font = '800 13px Roboto, Arial, sans-serif';
        ctx.fillText(phoneMarkTxt, x0 + 4 + Math.ceil(ctx.measureText(phone).width), yPhone + shadowPad);
      }
    }
    var cy = yChips + shadowPad;
    x = x0;
    function drawGroup(list, img, show) {
      if (!show) return;
      if (x > x0) {
        ctx.strokeStyle = '#dadce0';
        ctx.beginPath();
        ctx.moveTo(x + 4.5, cy + 2);
        ctx.lineTo(x + 4.5, cy + chipH - 2);
        ctx.stroke();
        x += 11;
      }
      if (img) ctx.drawImage(img, x, cy + (chipH - logo) / 2, logo, logo);
      else {
        snapRoundRect(ctx, x, cy + (chipH - logo) / 2, logo, logo, 3);
        ctx.fillStyle = '#e8f0fe';
        ctx.fill();
      }
      x += logo + gap;
      var i;
      for (i = 0; i < list.length; i++) {
        var m = measureSnapPill(ctx, list[i]);
        drawSnapPill(ctx, list[i], x, cy + (chipH - m.h) / 2);
        x += m.w + gap;
      }
    }
    drawGroup(chips.hwy, hwyImg, srcOn('hwy'));
    drawGroup(chips.c411, c411Img, srcOn('c411'));
    canvas.setAttribute('data-ss-snapshot', '1');
    return canvas;
  }
  function downloadSnapshot(blob, mc) {
    var a = document.createElement('a');
    var url = URL.createObjectURL(blob);
    a.href = url;
    a.download = 'MC-' + mc + '-snapshot.png';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 1000);
  }
  function showShareToast(anchor, text) {
    var old = document.querySelector('.ss-share-toast');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var tip = el('div', 'ss-share-toast', text);
    document.body.appendChild(tip);
    var r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: 16, bottom: 16, top: 16 };
    tip.style.left = Math.max(8, Math.round(r.left)) + 'px';
    tip.style.top = Math.max(8, Math.round(r.bottom + 6)) + 'px';
    setTimeout(function () {
      if (tip.parentNode) tip.parentNode.removeChild(tip);
    }, 1600);
  }
  function shareSnapshotBtn(mc, msg, fromAddr) {
    var b = shareIconBtn();
    b.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      var save = !!(ev.altKey || ev.shiftKey);
      withSnapLogos(function (hwyImg, c411Img) {
      var canvas = renderCarrierSnapshot(mc, msg, fromAddr, hwyImg, c411Img);
      function done(blob) {
        if (!blob) return;
        var stNow = ensureMc(mc);
        var plain = carrierClipboardText(
          carrierDisplayName(mc, stNow) || 'MC ' + mc,
          mc,
          snapshotDot(stNow),
          stNow.hwy && stNow.hwy.mcList
        );
        window.__ssLastSnapshot = { mc: mc, size: blob.size, type: blob.type, text: plain, lines: snapshotLines(mc, msg, fromAddr), dataUrl: canvas.toDataURL('image/png') };
        if (save || !navigator.clipboard || typeof navigator.clipboard.write !== 'function' || typeof ClipboardItem !== 'function') {
          downloadSnapshot(blob, mc);
          showShareToast(b, 'Saved image');
          return;
        }
        var png = blob.type === 'image/png' ? blob : new Blob([blob], { type: 'image/png' });
        window.__ssLastSnapshot.pngBytes = png.size;
        try {
          navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]).then(
            function () {
              showShareToast(b, 'Copied image!');
            },
            function () {
              downloadSnapshot(png, mc);
              showShareToast(b, 'Saved image');
            }
          );
        } catch (eClip) {
          downloadSnapshot(png, mc);
          showShareToast(b, 'Saved image');
        }
      }
      if (canvas.toBlob) canvas.toBlob(done, 'image/png');
      else done(null);
      });
    });
    return b;
  }
  function uniqMcs(mcs) {
    var out = [];
    var seen = {};
    var i;
    for (i = 0; i < (mcs || []).length; i++) {
      var mc = mcs[i];
      // 2026.50.2.4: the user's own MC (Settings) never becomes a bar card, in either display mode.
      if (!mc || seen[mc] || shouldIgnore(mc)) continue;
      seen[mc] = true;
      out.push(mc);
    }
    return dropDotTwins(out);
  }
  function cardStateSig(mc, msg, rateAmt) {
    var st = mcStore[mc] || {};
    var hwy = st.hwy || {};
    var fg = st.fg || {};
    var found = { truckPlates: [], trailerPlates: [], truckVins: [] };
    if (extrasOn('hwy', ['truckPlate', 'trailerPlate', 'truckVin'])) {
      found = findEquipMentions(messageBodyText(msg));
    }
    return [
      mc,
      extrasOnSig(),
      threshSig(),
      hwy.assessment || '',
      hwy.name || '',
      shareIconOn() ? 'share1' : 'share0',
      hwy.phone || '',
      hwy.fleet == null ? '' : hwy.fleet,
      hwy.safety == null ? '' : hwy.safety,
      hwy.connStatus || '',
      // 2026.50.2.1: a connection date that arrives after the card was painted repaints the card.
      (hwy.connAt || '') + (hwy.invBy || '') + (hwy.cmpBy || '') + (hwy.dnuBy || '') + (hwy.dnuAt || ''),
      hwy.dnu ? '1' : '0',
      hwy.login ? '1' : '0',
      Array.isArray(hwy.vehicles) ? String(hwy.vehicles.length) : '',
      hwy.alerts == null ? '' : hwy.alerts,
      hwy.cargoAmt == null ? '' : hwy.cargoAmt,
      hwy.bipdAmt == null ? '' : hwy.bipdAmt,
      hwy.glAmt == null ? '' : hwy.glAmt,
      (hwy.emails || []).length,
      hwyEmailsKnown(st.hwy) ? 'k' : '',
      st.fg ? '1' : '0',
      fg.hasFg ? '1' : '0',
      fg.date || '',
      fg.type || '',
      fg.login ? '1' : '0',
      fg.error ? '1' : '0',
      fg.authority || '',
      fg.authMonths == null ? '' : fg.authMonths,
      fg.effectiveMonths == null ? '' : fg.effectiveMonths,
      fg.c411Phone10 || '',
      sessionC411 === false ? '0' : '1',
      fg.majorChange5y ? '1' : '0',
      fg.authSince || '',
      (found.truckPlates || []).join(','),
      (found.trailerPlates || []).join(','),
      (found.truckVins || []).join(','),
      messageFromAddr(msg) || '',
      rateAmt == null ? '' : String(rateAmt),
      hwy.id ? 'n' : '',
      Array.isArray(hwy.partialWhy) ? hwy.partialWhy.join('|') : ''
    ].join('\t');
  }
  function hydrateFgFromCache(mc) {
    var st = mcStore[mc];
    if (!st || (st.fg && !st.fg.error && !st.fg.login)) return;
    var hit = getC411Cached(mc);
    if (!hit || hit.login || hit.error) return;
    st.fg = hit;
  }
  function phoneMatchMark(st) {
    var hwyPhone = st && st.hwy && st.hwy.phone;
    var fg = st && st.fg;
    if (!hwyPhone || !fg || fg.login || fg.error || sessionC411 === false) return null;
    if (!srcOn('c411')) return null;
    var hwy10 = nanp10(hwyPhone);
    var c41110 = fg.c411Phone10 || nanp10(fg.c411Phone);
    if (!hwy10 || !c41110 || !fg.c411Phone) return null;
    var ok = hwy10 === c41110;
    var mark = el('span', 'ss-phone-match ' + (ok ? 'ss-phone-ok' : 'ss-phone-bad'), ok ? '\u2713' : '\u2715');
    var hwyShow = formatHwyPhone(hwy10) || String(hwyPhone);
    var c411Show = fg.c411Phone || formatHwyPhone(c41110);
    bindHoverTip(
      mark,
      ok
        ? 'Phone matches Carrier411: ' + c411Show
        : 'Phone mismatch \u2014 Highway: ' + hwyShow + ' \u00b7 Carrier411: ' + c411Show
    );
    mark.setAttribute('data-ss-phone-match', ok ? '1' : '0');
    return mark;
  }
  function fillMsgBar(bar, msg, mcs, rateAmt, keepIgnored) {
    if (keepIgnored) {
      var kept = [];
      var seenK = {};
      var ki;
      for (ki = 0; ki < (mcs || []).length; ki++) {
        var km = normMc(mcs[ki]);
        if (!km || seenK[km]) continue;
        seenK[km] = true;
        kept.push(km);
      }
      mcs = kept;
    } else {
      mcs = uniqMcs(mcs);
    }
    var hi;
    for (hi = 0; hi < mcs.length; hi++) hydrateFgFromCache(mcs[hi]);
    var sig = mcs
      .map(function (mc) {
        return cardStateSig(mc, msg, rateAmt);
      })
      .join('\n');
    if (bar.getAttribute('data-ss-sig') === sig && bar.firstChild) return;
    if (fastTipAnchor && bar.contains(fastTipAnchor)) hideFastTip();
    if (eqHiState && eqHiState.msg === msg) hideEquipHi();
    while (bar.firstChild) bar.removeChild(bar.firstChild);
    mcs.forEach(function (mc, idx) {
      bar.appendChild(buildMsgCard(msg, mc, rateAmt, idx === 0));
    });
    bar.setAttribute('data-ss-sig', sig);
  }

  var lookupMcNum = '';
  function lookupHostMsg(mc) {
    var root = openThreadRoot();
    if (root && root.querySelectorAll) {
      var wraps = root.querySelectorAll('.hwy-mc-wrap[data-hwy-mc="' + mc + '"]');
      var wi;
      for (wi = wraps.length - 1; wi >= 0; wi--) {
        var msg = messageRoot(wraps[wi]);
        if (msg) return msg;
      }
    }
    return document.body;
  }
  function lookupPanel() {
    return document.getElementById('ss-hwy-c411-panel');
  }
  function lookupResultHost() {
    var panel = lookupPanel();
    if (!panel) return null;
    var host = panel.querySelector('.ss-lu-result');
    if (host) return host;
    var row = panel.querySelector('.ss-lu-row');
    if (!row || !row.parentNode) return null;
    host = el('div', 'ss-lu-result');
    row.parentNode.insertBefore(host, row.nextSibling);
    return host;
  }
  function closeMcLookup() {
    lookupMcNum = '';
    var leftover = document.getElementById('ss-mc-lookup-pop');
    if (leftover && leftover.parentNode) leftover.parentNode.removeChild(leftover);
    var panel = lookupPanel();
    if (panel) {
      var host = panel.querySelector('.ss-lu-result');
      if (host && host.parentNode) host.parentNode.removeChild(host);
      var err0 = panel.querySelector('.ss-lu-err');
      if (err0) err0.textContent = '';
    }
  }
  function fitLookupResult(card) {
    if (!card || !card.querySelector) return;
    var row = card.querySelector('.ss-intel-row');
    var nameEl = card.querySelector('.ss-intel-name');
    var phone = card.querySelector('.ss-intel-phone');
    var share = card.querySelector('.ss-share-btn');
    card.classList.toggle('ss-lu-share', !!share);
    if (row && phone && !row.querySelector('.ss-lu-phone')) {
      var sep = phone.previousElementSibling;
      var wrap = el('span', 'ss-lu-phone');
      if (sep && sep.classList && sep.classList.contains('ss-intel-sep')) row.insertBefore(wrap, sep);
      else row.insertBefore(wrap, phone);
      if (sep && sep.classList && sep.classList.contains('ss-intel-sep')) wrap.appendChild(sep);
      wrap.appendChild(phone);
      var mark = wrap.nextElementSibling;
      if (!mark || !mark.classList || !mark.classList.contains('ss-phone-match')) mark = phone.nextElementSibling;
      if (mark && mark.classList && mark.classList.contains('ss-phone-match')) wrap.appendChild(mark);
    }
    if (nameEl) {
      nameEl.style.maxWidth = '100%';
      var full = nameEl.getAttribute('data-ss-full-name') || nameEl.textContent || '';
      nameEl.textContent = full;
    }
    var pills = card.querySelector('.ss-intel-pills');
    if (pills) pills.style.zoom = '';
    if (row) row.style.zoom = '';
    var c411 = card.querySelector('.hwy-c411-hit');
    var hwy = card.querySelector('.hwy-mc-hit');
    if (c411 && hwy && c411.getBoundingClientRect().top > hwy.getBoundingClientRect().top + 4) {
      c411.style.borderLeft = '0';
      c411.style.paddingLeft = '0';
      c411.style.marginLeft = '0';
    }
    var phoneWrap = card.querySelector('.ss-lu-phone');
    var nameNow = card.querySelector('.ss-intel-name');
    if (phoneWrap && nameNow) {
      var sepNow = phoneWrap.querySelector('.ss-intel-sep');
      var wrapped = phoneWrap.getBoundingClientRect().top > nameNow.getBoundingClientRect().top + 4;
      if (sepNow) sepNow.style.display = wrapped ? 'none' : '';
    }
  }
  function paintMcLookupBar() {
    if (!lookupMcNum) return;
    var body = lookupResultHost();
    if (!body) return;
    var msg = lookupHostMsg(lookupMcNum);
    var bar = body.querySelector('.ss-intel-msg');
    if (!bar) {
      bar = el('div', 'ss-intel-msg ss-v1-host');
      body.appendChild(bar);
    }
    var rate = null;
    try {
      if (msg && msg !== document.body) {
        rate = rateForBarMessage(msg, senderRateMap(openThreadRoot()));
      }
    } catch (eRate) {}
    fillMsgBar(bar, msg, [lookupMcNum], rate, true);
    fitLookupResult(bar.querySelector('.ss-intel-card'));
    if (body.firstChild !== bar) body.insertBefore(bar, body.firstChild);
    var err = lookupPanel() && lookupPanel().querySelector('.ss-lu-err');
    var card = bar.querySelector('.ss-intel-card');
    if (err) {
      if (!card) err.textContent = 'Lookup did not return a carrier card.';
      else {
        var st = mcStore[lookupMcNum] || {};
        var hwy = st.hwy || {};
        var fg = st.fg || {};
        var hwyOk = !!(hwy && (hwy.name || hwy.assessment || hwy.id) && !hwy.error && !hwy.login);
        if (hwy.login || (fg.login && !hwyOk)) err.textContent = 'Sign in to finish this lookup.';
        else if (hwy.error && !hwyOk) err.textContent = 'Lookup failed. Try again.';
        else err.textContent = '';
      }
    }
    if (card && !body.querySelector('.ss-lu-clear')) {
      var clear = el('button', 'ss-lu-clear', 'Clear');
      clear.type = 'button';
      clear.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        closeMcLookup();
      });
      body.appendChild(clear);
    } else if (card) {
      var clearNow = body.querySelector('.ss-lu-clear');
      if (clearNow && clearNow.previousSibling !== bar) body.appendChild(clearNow);
    }
  }
  function submitMcLookup(raw) {
    var mc = normMc(raw);
    var panel = lookupPanel();
    var err = panel && panel.querySelector('.ss-lu-err');
    if (!mc || mc.length < 4) {
      if (err) err.textContent = 'Enter an MC number.';
      return;
    }
    if (err) err.textContent = '';
    lookupMcNum = mc;
    ensureMc(mc);
    var st = mcStore[mc];
    if (st && st.subs && !st._ssLookupSub) {
      st._ssLookupSub = true;
      st.subs.push(function () {
        if (lookupMcNum === mc) paintMcLookupBar();
      });
    }
    paintMcLookupBar();
  }
  function openMcLookup(prefill) {
    if (!isPanelOpen()) {
      try {
        openPanel();
      } catch (eOpen) {}
    }
    var panel = lookupPanel();
    var field = panel && panel.querySelector('.ss-lu-row input');
    if (field && prefill) field.value = String(prefill);
    if (prefill) submitMcLookup(prefill);
    else if (field) {
      try {
        field.focus();
      } catch (eF) {}
    }
  }
  function ensureLookupBtn() {
    var leftover = document.getElementById('ss-mc-lookup-btn');
    if (leftover && leftover.parentNode) leftover.parentNode.removeChild(leftover);
  }
  // Header: pause button first (top-left), then the Highway carrier name (hwy.name = legal_name || name).

  var MINIMIZE_TIP = 'Pauses Carrier Vetting';
  function pauseIconSvg() {
    var svg = svgEl('svg', { viewBox: '0 0 12 12', width: '12', height: '12', 'aria-hidden': 'true' });
    svg.appendChild(svgEl('circle', { cx: '6', cy: '6', r: '5.5', fill: '#FEF08A', stroke: '#CA8A04', 'stroke-width': '1' }));
    svg.appendChild(svgEl('rect', { x: '3.9', y: '3.4', width: '1.5', height: '5.2', rx: '0.5', fill: '#713F12' }));
    svg.appendChild(svgEl('rect', { x: '6.6', y: '3.4', width: '1.5', height: '5.2', rx: '0.5', fill: '#713F12' }));
    return svg;
  }
  function minimizeBtn() {
    var b = el('span', 'ss-intel-min ss-pause-btn');
    b.appendChild(pauseIconSvg());
    b.setAttribute('role', 'button');
    b.setAttribute('tabindex', '0');
    b.setAttribute('aria-label', MINIMIZE_TIP);
    bindHoverTip(b, MINIMIZE_TIP);
    function stop(ev) {
      ev.preventDefault();
      ev.stopPropagation();
    }
    function go(ev) {
      stop(ev);
      try {
        hideFastTip();
      } catch (eTip) {}
      setRunPaused(true);
    }
    b.addEventListener('mousedown', stop);
    b.addEventListener('mouseup', stop);
    b.addEventListener('click', go);
    b.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') go(ev);
      else ev.stopPropagation();
    });
    return b;
  }
  // "One summary bar" display mode: a single bar under the subject of the open thread.
  var SUM_ROWS = 1;
  var sumOpen = {};
  function sumThreadKey(root) {
    return (root && root.getAttribute && root.getAttribute('data-thread-perm-id')) || String(location.hash || '');
  }
  // Geometry comes from the thread's own scrolling pane (nearest scrollable ancestor, by computed
  // style): right edge = pane's right edge (minus its scrollbar), top = just under whatever sits above
  // the thread inside the pane (the toolbar row). Recomputed on resize, scroll, pane resize and repaint
  // (rAF-batched; no polling).
  var sumGeo = { root: null, subj: null, pane: null, dy: null, right: 0, contentTop: null, needFull: false, thread: '', raf: 0, wired: false, ro: null, freeKey: '', freeTop: null };
  function sumFindPane(root, subj) {
    var n = subj || root;
    var de = document.documentElement;
    while (n && n !== document.body && n !== de) {
      var cs = null;
      try {
        cs = getComputedStyle(n);
      } catch (eCs) {}
      if (cs && /(auto|scroll|overlay)/.test(cs.overflowY) && n.clientHeight > 0 && n.scrollHeight > n.clientHeight + 1) return n;
      n = n.parentElement;
    }
    return null;
  }
  // 1.10: the card is ONE compact line in the strip between the toolbar/pager row and the subject.
  // "Is there Gmail content under this point?" (text, button, link, icon, image) is found generically
  // from what is on screen (no Gmail class or ID names).
  var SUM_CONTENT_TAGS = { A: 1, BUTTON: 1, INPUT: 1, SELECT: 1, TEXTAREA: 1, IMG: 1, CANVAS: 1, VIDEO: 1, IFRAME: 1, LABEL: 1 };
  var SUM_CONTENT_ROLES = /^(button|link|tab|menuitem|menuitemcheckbox|menuitemradio|checkbox|switch|option|textbox|combobox|searchbox|menu|tablist|radio|slider)$/;
  function sumPointHasContent(x, y) {
    var e = document.elementFromPoint(x, y);
    var depth = 0;
    while (e && depth < 3) {
      if (e === document.body || e === document.documentElement) return false;
      var isSvg = !!e.ownerSVGElement || String(e.tagName).toLowerCase() === 'svg';
      if (SUM_CONTENT_TAGS[e.tagName] && !isSvg) return true;
      if (isSvg) {
        var sr = e.getBoundingClientRect();
        if (sr.width <= 260 && sr.height <= 90) return true;
      }
      if (SUM_CONTENT_ROLES.test(e.getAttribute('role') || '')) return true;
      if (e.hasAttribute('tabindex') || e.hasAttribute('data-tooltip') || e.hasAttribute('aria-label') || e.hasAttribute('jsaction')) {
        var er = e.getBoundingClientRect();
        if (er.width <= 260 && er.height <= 90) return true;
      }
      var k = e.firstChild;
      while (k) {
        if (k.nodeType === 3 && /\S/.test(k.nodeValue)) {
          try {
            var rg = document.createRange();
            rg.selectNodeContents(k);
            var rl = rg.getClientRects();
            for (var q = 0; q < rl.length; q++) {
              if (x >= rl[q].left - 2 && x <= rl[q].right + 2 && y >= rl[q].top - 2 && y <= rl[q].bottom + 2) return true;
            }
          } catch (eRg) {}
        }
        k = k.nextSibling;
      }
      e = e.parentElement;
      depth++;
    }
    return false;
  }
  // Scan upward from yFrom: the highest y with nothing in [x0, x1] on any row between it and yFrom.
  function sumScanFreeTop(x0, x1, yFrom, yMin) {
    var key =
      Math.round(x0) +
      ':' +
      Math.round(x1) +
      ':' +
      Math.round(yFrom) +
      ':' +
      Math.round(yMin) +
      ':' +
      String(location.hash || '');
    if (sumGeo.freeKey === key && sumGeo.freeTop != null) return sumGeo.freeTop;
    var y;
    var x;
    var last = yFrom;
    var vh = document.documentElement.clientHeight;
    // Coarser steps than the old 3px/22px grid: same placement band, far fewer layout hits
    // on long threads and multi-tab Gmail.
    for (y = Math.min(yFrom, vh - 2); y >= Math.max(yMin, 1); y -= 8) {
      for (x = x0; x <= x1; x += 36) {
        if (sumPointHasContent(x, y)) {
          sumGeo.freeKey = key;
          sumGeo.freeTop = last;
          return last;
        }
      }
      last = y;
    }
    sumGeo.freeKey = key;
    sumGeo.freeTop = last;
    return last;
  }
  // Horizontal bounds of the reading column: the widest ancestor of the subject that starts at (or left of)
  // the subject's left edge and stays inside the window. Does not depend on the element being scrollable.
  function sumColumnBounds(subj, de, pane) {
    var sr = subj.getBoundingClientRect();
    if (pane) {
      var p = pane.getBoundingClientRect();
      var prr = Math.min(p.left + pane.clientWidth, de.clientWidth);
      if (prr - p.left > 120 && p.left <= sr.left + 2) return { left: p.left, right: prr };
    }
    var cands = [];
    var n = subj;
    var guard = 0;
    while (n && n !== document.body && n !== de && guard++ < 30) {
      var r = n.getBoundingClientRect();
      if (r.width > 240 && r.left <= sr.left + 2 && r.right >= sr.right - 2 && r.right <= de.clientWidth + 1) cands.push({ left: r.left, right: r.right });
      n = n.parentElement;
    }
    var best = null;
    var k;
    // Prefer the widest column that does not start at the window edge (leaves out the left navigation).
    for (k = 0; k < cands.length; k++) if (cands[k].left >= 60 && (!best || cands[k].right - cands[k].left > best.right - best.left)) best = cands[k];
    if (!best) for (k = 0; k < cands.length; k++) if (!best || cands[k].right - cands[k].left > best.right - best.left) best = cands[k];
    if (!best) best = { left: sr.left, right: Math.min(sr.right, de.clientWidth) };
    return best;
  }
  function sumPagerTextBottom(yMax) {
    var list = document.querySelectorAll('.Dj');
    var best = null;
    var i;
    var re = /[\d,.]+(?:\s*[\u2013\u2014-]\s*[\d,.]+)?\s+of\s+[\d,.]+/;
    for (i = 0; i < list.length; i++) {
      if (!re.test(list[i].textContent)) continue;
      var tw = document.createTreeWalker(list[i], 4);
      var n;
      while ((n = tw.nextNode())) {
        if (!/\S/.test(n.nodeValue)) continue;
        var rg = document.createRange();
        rg.selectNode(n);
        var rl = rg.getClientRects();
        var q;
        for (q = 0; q < rl.length; q++) {
          if (rl[q].height > 0 && rl[q].bottom <= yMax && (best == null || rl[q].bottom > best)) best = rl[q].bottom;
        }
      }
    }
    return best;
  }
  function nmSafeFloor(level) {
    return level === 'ss-short' || level === 'ss-min' ? 18 : 36;
  }
  function placeSumBar(bar, root, full) {
    if (!bar) return;
    if (threadAnchorGone(root)) {
      dropClosedThreadBars();
      return;
    }
    var g = sumGeo;
    var de = document.documentElement;
    var subj = threadSubjectIn(root);
    // A hidden or zero-size subject makes the column bounds collapse to 0, and the bar is dropped.
    // view=lg pages can carry such a heading while the message itself is fully visible.
    if (subj) {
      var subjBox = subj.getBoundingClientRect();
      if (!isShown(subj) || subjBox.width < 2 || subjBox.height < 2) subj = null;
    }
    var tkey = sumThreadKey(root);
    if (full || g.root !== root || g.subj !== subj || g.thread !== tkey || (g.pane && !g.pane.isConnected)) {
      if (g.root !== root || g.thread !== tkey || (g.pane && !g.pane.isConnected)) {
        g.contentTop = null;
        g.freeKey = '';
        g.freeTop = null;
      }
      full = true;
      g.root = root;
      g.subj = subj;
      g.thread = tkey;
      g.pane = sumFindPane(root, subj);
      g.dy = null;
      // Re-observe only when the observed elements changed: observe() always fires an initial callback,
      // so re-observing on every full placement would loop forever.
      if (typeof ResizeObserver === 'function' && (g.roPane !== g.pane || g.roRoot !== root || !g.ro)) {
        try {
          if (!g.ro) g.ro = new ResizeObserver(function () {
            scheduleSumPlace(true);
          });
          g.ro.disconnect();
          g.ro.observe(g.pane || root);
          if (g.pane) g.ro.observe(root);
          g.roPane = g.pane;
          g.roRoot = root;
        } catch (eRo) {}
      }
    }
    var pane = g.pane;
    var rr = root.getBoundingClientRect();
    var pr;
    if (pane) pr = pane.getBoundingClientRect();
    else {
      // No inner scroll pane (the page itself scrolls): pin to where the thread started at scroll 0.
      if (full || g.npTop == null || g.npRoot !== root) { g.npTop = rr.top + (window.pageYOffset || 0); g.npRoot = root; }
      pr = { top: g.npTop, left: rr.left, right: rr.right, width: rr.width, height: rr.height };
    }
    var col = sumColumnBounds(subj || root, de, pane);
    var rightEdge = col.right;
    var leftEdge = col.left;
    if (pane) {
      var paneBox = pane.getBoundingClientRect();
      if (paneBox.width > 80) {
        leftEdge = Math.max(leftEdge, paneBox.left);
        rightEdge = Math.min(rightEdge, paneBox.left + pane.clientWidth);
      }
    }
    // Stay inside the thread root as well (1.10 aligned to it).
    if (rr.width > 300 && rr.right < rightEdge && rr.right > leftEdge + 300) rightEdge = rr.right;
    if (isFullMessageView() && (rightEdge - leftEdge <= 120 || pr.height <= 40)) {
      var bodyBox = (root.getBoundingClientRect && root.getBoundingClientRect()) || { top: 0, height: de.clientHeight };
      leftEdge = 0;
      rightEdge = de.clientWidth;
      if (pr.height <= 40) pr = { top: bodyBox.top, left: 0, right: de.clientWidth, width: de.clientWidth, height: Math.max(bodyBox.height, de.clientHeight) };
    }
    var ok = pr.height > 40 && rightEdge - leftEdge > 120 && !document.hidden;
    var first = bar.querySelector('.ss-intel-card');
    if (full || g.dy == null) {
      var moreEl = bar.querySelector('.ss-sum-more');
      var moreW = moreEl ? moreEl.offsetWidth + 6 : 0;
      var chipW = moreW;
      if (moreEl && moreEl.hasAttribute('data-ss-chip')) {
        var hadShort = bar.classList.contains('ss-short');
        bar.classList.add('ss-short');
        chipW = moreEl.offsetWidth + 3;
        if (!hadShort) bar.classList.remove('ss-short');
      }
      var avail = Math.max(120, Math.round(rightEdge - leftEdge - 16));
      // The subject (first content in the thread, measured at scroll 0) limits how far down the card may reach.
      var contentTop = subj ? subj.getBoundingClientRect().top : rr.top;
      var scrolled = pane ? pane.scrollTop > 1 : (window.pageYOffset || 0) > 1;
      if (scrolled && g.contentTop != null) contentTop = g.contentTop;
      else g.contentTop = contentTop;
      var x1 = Math.round(rightEdge - 8);
      // The vertical position is decided separately and never changes the level.
      var x0s = Math.round(leftEdge + 8);
      var levels = ['', 'ss-tight', 'ss-short', 'ss-min'];
      var li;
      var chosen = levels[levels.length - 1];
      bar.style.visibility = 'hidden';
      for (li = 0; li < levels.length; li++) {
        bar.classList.remove('ss-tight', 'ss-short', 'ss-tiny', 'ss-min', 'ss-thin');
        if (levels[li]) bar.classList.add(levels[li]);
        bar.style.maxWidth = 'none';
        bar.style.setProperty('--ss-bw', 'none');
        var need = 0;
        var cds = bar.querySelectorAll('.ss-intel-card');
        var ci;
        var nameFloor = nmSafeFloor(levels[li]);
        for (ci = 0; ci < cds.length; ci++) {
          var nmE = cds[ci].querySelector('.ss-intel-name');
          need = Math.max(need, cds[ci].scrollWidth - Math.max(0, (nmE ? nmE.offsetWidth : 0) - nameFloor));
        }
        var lvlMoreW = levels[li] === 'ss-short' ? chipW : moreW;
        if (need + lvlMoreW <= avail) {
          chosen = levels[li];
          break;
        }
      }
      if (chosen === 'ss-min' && rightEdge - leftEdge >= 560) chosen = 'ss-short';
      bar.classList.remove('ss-tight', 'ss-short', 'ss-tiny', 'ss-min', 'ss-thin', 'ss-sum-wrap');
      if (chosen) bar.classList.add(chosen);
      var oneLineNeed = 0;
      var oneCards = bar.querySelectorAll('.ss-intel-card');
      var oc;
      for (oc = 0; oc < oneCards.length; oc++) oneLineNeed = Math.max(oneLineNeed, oneCards[oc].scrollWidth);
      if (oneLineNeed > avail && rightEdge - leftEdge < 900) bar.classList.add('ss-sum-wrap');
      bar.style.maxWidth = avail + 'px';
      bar.style.setProperty('--ss-bw', Math.max(160, avail - (chosen === 'ss-short' ? chipW : moreW)) + 'px');
      var h = first ? first.getBoundingClientRect().height : 22;
      if (!h) h = 22;
      var padRoom = Math.max(0, Math.min(14, Math.round(contentTop - pr.top - 3)));
      var w = Math.min(bar.offsetWidth || avail, avail);
      var x0 = Math.round(Math.max(leftEdge + 8, x1 - w));
      bar.style.visibility = 'hidden';
      var pagerBottom = sumPagerTextBottom(contentTop);
      var freeTop = pagerBottom != null ? pagerBottom - 1 : sumScanFreeTop(x0, x1, Math.round(pr.top) - 1, Math.round(pr.top) - 70);
      bar.style.visibility = '';
      var placed = null;
      var pi;
      for (pi = 0; pi < 2 && !placed; pi++) {
        var limit = pr.top + (pi ? padRoom : 0) - 1;
        if (freeTop + 2 + h <= limit) placed = { top: freeTop + 2 };
      }
      if (!placed && chosen !== 'ss-min') bar.classList.add('ss-thin');
      var topAbs = pagerBottom != null ? pagerBottom + 1 : freeTop + 2;
      g.dy = topAbs - pr.top;
      g.right = Math.max(0, Math.round(de.clientWidth - rightEdge + 8));
    }
    // Sizes already include --ss-z. Dividing by the old CSS zoom pushed the bar down and left.
    var topPx = Math.round(pr.top + g.dy);
    // A full-message page can compute a top at or above the viewport edge. Keep the bar pinned
    // instead of dropping it after the body was already marked scanned.
    if (isFullMessageView() && topPx <= 0) topPx = 9;
    if (!ok || topPx <= 0) {
      dropClosedThreadBars();
      return;
    }
    bar.style.top = topPx + 'px';
    bar.style.right = Math.round(g.right) + 'px';
    if (rightEdge - leftEdge > 80) {
      var clampW = Math.max(120, Math.round(rightEdge - leftEdge - 16));
      bar.style.maxWidth = clampW + 'px';
    }
    bar.style.visibility = bar.querySelector('.ss-intel-card') ? 'visible' : 'hidden';
  }
  function scheduleSumPlace(full) {
    var g = sumGeo;
    if (full === true) g.needFull = true;
    if (g.raf) return;
    var run = function () {
      if (!g.raf) return;
      g.raf = 0;
      var f = !!g.needFull;
      g.needFull = false;
      var bar = document.getElementById('ss-intel-bar');
      if (!bar) return;
      if (threadAnchorGone(g.root)) {
        dropClosedThreadBars();
        return;
      }
      placeSumBar(bar, g.root, f);
    };
    g.raf = 1;
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
    setTimeout(run, 64);
  }
  function wireSumBar() {
    if (sumGeo.wired) return;
    sumGeo.wired = true;
    window.addEventListener(
      'scroll',
      function () {
        noteScroll();
        scheduleSumPlace(false);
      },
      { capture: true, passive: true }
    );
    window.addEventListener(
      'resize',
      function () {
        scheduleSumPlace(true);
      },
      { passive: true }
    );
  }
  function paintSummaryBar(root, items, sumFrom) {
    var bar = document.getElementById('ss-intel-bar');
    if (!items.length) {
      dropNode(bar);
      return null;
    }
    // 1.8: the bar is the first child of the script's own thread root, right-aligned and
    // position:sticky, so it sits under the toolbar row, above the subject, and stays in view while
    // the thread scrolls. No Gmail class/ID anchors; the browser recomputes it on resize, split
    // toggle and scroll (no JS geometry, no polling). Thread change repaints into the new root.
    if (root.closest && root.closest('tr.zA')) return null;
    if (!bar) {
      bar = el('div', 'ss-intel-msg ss-sum-bar');
      bar.id = 'ss-intel-bar';
    }
    var strays = document.querySelectorAll('.ss-sum-bar');
    var sti;
    for (sti = 0; sti < strays.length; sti++) if (strays[sti] !== bar) dropNode(strays[sti]);
    if (bar.parentNode !== document.body) document.body.appendChild(bar);
    wireSumBar();
    var key = sumThreadKey(root);
    var open = !!sumOpen[key];
    var hi;
    for (hi = 0; hi < items.length; hi++) hydrateFgFromCache(items[hi].mc);
    var shown = open ? items : items.slice(0, SUM_ROWS);
    var sig =
      (open ? 'o' : 'c') +
      items.length +
      '\t' +
      (sumFrom || '') +
      '\n' +
      shown
        .map(function (it) {
          return cardStateSig(it.mc, it.msg, it.rate);
        })
        .join('\n');
    if (bar.getAttribute('data-ss-sig') === sig && bar.firstChild) {
      placeSumBar(bar, root, false);
      return bar;
    }
    if (fastTipAnchor && bar.contains(fastTipAnchor)) hideFastTip();
    while (bar.firstChild) bar.removeChild(bar.firstChild);
    if (items.length > SUM_ROWS) {
      var more = el('button', 'ss-sum-more', open ? 'Show less \u25b4' : '+' + (items.length - SUM_ROWS) + ' more \u25be');
      if (!open) more.setAttribute('data-ss-chip', '+' + (items.length - SUM_ROWS));
      more.type = 'button';
      more.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        sumOpen[key] = !open;
        bar.removeAttribute('data-ss-sig');
        schedulePaintBar();
      });
      bar.appendChild(more);
    }
    var list = el('div', 'ss-sum-list');
    shown.forEach(function (it, idx) {
      list.appendChild(buildMsgCard(it.msg, it.mc, it.rate, idx === 0, sumFrom || ''));
    });
    bar.appendChild(list);
    Array.prototype.forEach.call(list.querySelectorAll('.ss-intel-card'), function (cd) {
      cd.addEventListener('mouseenter', function () {
        if (!bar.classList.contains('ss-min')) return;
        var nm = cd.querySelector('.ss-intel-name');
        var mcE = cd.querySelector('.ss-intel-mc');
        var ph = cd.querySelector('.ss-intel-phone');
        var pl = [];
        Array.prototype.forEach.call(cd.querySelectorAll('.hwy-mc-pill'), function (pp) {
          pl.push(pp.textContent.replace(/\s+/g, ' ').trim());
        });
        showConnTip(cd, (nm ? nm.textContent : '') + (mcE ? '  ' + mcE.textContent : '') + (ph ? '  ' + ph.textContent : '') + '\n' + pl.join(' \u00b7 '), true);
      });
      cd.addEventListener('mouseleave', hideConnTip);
    });
    // 1.11: no native browser tooltips on the summary card (light hover panels only).
    var titled = bar.querySelectorAll('[title]');
    var tti;
    for (tti = 0; tti < titled.length; tti++) titled[tti].removeAttribute('title');
    bar.setAttribute('data-ss-sig', sig);
    bar._ssNav = { key: sumThreadKey(root), hash: String(location.hash || '') };
    placeSumBar(bar, root, true);
    return bar;
  }

  // 2026.50.2.5: the summary bar is an overlay on <body>, so Gmail leaving a thread (another email,
  // back to the inbox) did not remove it until the next scan. Hide it at once on a URL change or a
  // click on another inbox/list row; the normal scan repaints it for the new thread.
  var sumNavHold = null; // { key, hash, t } of the thread whose bar was cleared by navigation
  var SUM_NAV_HOLD_MS = 1500;
  // 2026.50.2.7: DOM element of the thread that was open when navigation cleared the bar.
  var sumNavClearedRoot = null;
  function sumNavHashIsList(hash) {
    return String(hash || '').replace(/^#/, '').indexOf('/') === -1;
  }
  // 2026.50.2.8: per-email bars shown in summary mode (multi-carrier thread) are cleared on navigation too.
  function threadIntelBars() {
    var out = [];
    var all = document.querySelectorAll('.ss-intel-msg');
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === 'ss-intel-bar') continue;
      if (all[i].closest && all[i].closest('#ss-hwy-c411-panel, #ss-mc-lookup-pop')) continue;
      out.push(all[i]);
    }
    return out;
  }
  function dropThreadIntelBars() {
    var bars = threadIntelBars();
    for (var i = 0; i < bars.length; i++) dropNode(bars[i]);
    var hosts = document.querySelectorAll('tr.ss-intel-tr, .ss-intel-host');
    for (var j = 0; j < hosts.length; j++) if (!hosts[j].querySelector('.ss-intel-msg')) dropNode(hosts[j]);
  }
  function clearSumBarForNav(fromClick) {
    if (isPaused()) return;
    var bar = document.getElementById('ss-intel-bar');
    if (!bar) {
      var tb = threadIntelBars();
      if (!tb.length) return;
      bar = tb[0];
    }
    // URL event for the same URL the bar was painted on: nothing changed.
    if (fromClick !== true && bar._ssNav && String(location.hash || '') === bar._ssNav.hash) return;
    // 2026.50.2.7: a row click can clear the bar, Gmail then swaps in the new thread (bar repaints for
    // it) and only afterwards updates the URL. That late URL event is not a new navigation: the bar on
    // screen belongs to the thread now open, so keep it and just remember the new URL.
    if (fromClick !== true && sumNavClearedRoot) {
      var curRoot = openThreadRoot();
      if (
        curRoot &&
        curRoot !== sumNavClearedRoot &&
        !sumNavHashIsList(location.hash) &&
        bar._ssNav &&
        bar._ssNav.key === sumThreadKey(curRoot)
      ) {
        bar._ssNav.hash = String(location.hash || '');
        sumNavClearedRoot = null;
        return;
      }
    }
    var nav = bar._ssNav || { key: '', hash: String(location.hash || '') };
    sumNavHold = { key: nav.key, hash: nav.hash, t: Date.now() };
    try {
      sumNavClearedRoot = openThreadRoot();
    } catch (eRoot) {
      sumNavClearedRoot = null;
    }
    dropClosedThreadBars();
  }
  function sumNavBlocks(root) {
    if (!sumNavHold) return false;
    if (!root) {
      // Inbox / no open thread: nothing to show. Next thread open paints normally.
      sumNavHold = null;
      return false;
    }
    var key = sumThreadKey(root);
    if (key !== sumNavHold.key) {
      // Gmail now shows a different thread.
      sumNavHold = null;
      return false;
    }
    // The old thread is still in the DOM. Keep the bar hidden while the URL points elsewhere
    // (another thread, or the list).
    var nowHash = String(location.hash || '');
    if (nowHash !== sumNavHold.hash) {
      // A reused thread pane can keep the same key after the URL changes. Do not
      // hide the bar forever: release the hold once the navigation window ends.
      if (Date.now() - sumNavHold.t > SUM_NAV_HOLD_MS) {
        sumNavHold = null;
        return false;
      }
      setTimeout(schedulePaintBar, SUM_NAV_HOLD_MS - (Date.now() - sumNavHold.t) + 50);
      return true;
    }
    setTimeout(schedulePaintBar, SUM_NAV_HOLD_MS - (Date.now() - sumNavHold.t) + 50);
    // URL unchanged (row click before Gmail updates the URL, or a click that did not navigate):
    // hold briefly, then let the normal scan repaint.
    if (Date.now() - sumNavHold.t > SUM_NAV_HOLD_MS) {
      sumNavHold = null;
      return false;
    }
    return true;
  }
  function bindSumNavClear() {
    if (window.__ssSumNavBound) return;
    window.__ssSumNavBound = true;
    window.addEventListener('hashchange', clearSumBarForNav, true);
    window.addEventListener('popstate', clearSumBarForNav, true);
    // Gmail can also change the URL with history.pushState / replaceState (no hashchange event).
    try {
      ['pushState', 'replaceState'].forEach(function (fn) {
        var orig = history[fn];
        if (typeof orig !== 'function' || orig._ssNav) return;
        var wrapped = function () {
          var before = String(location.href);
          var r = orig.apply(this, arguments);
          if (String(location.href) !== before) clearSumBarForNav();
          return r;
        };
        wrapped._ssNav = true;
        history[fn] = wrapped;
      });
    } catch (eHist) {}
    document.addEventListener(
      'click',
      function (ev) {
        try {
          if (isPaused()) return;
          var t = ev.target;
          if (!t || !t.closest) return;
          if (t.closest('#ss-intel-bar, #ss-hwy-c411-panel, #ss-ss-callout')) return;
          var row = t.closest('tr.zA');
          if (!row) return;
          if (t.closest('[role="checkbox"], .oZ, .T-KT')) return; // selecting rows is not opening
          var bar = document.getElementById('ss-intel-bar') || threadIntelBars()[0];
          if (!bar) return;
          var cur = (bar._ssNav && bar._ssNav.key) || '';
          var rowKey = row.getAttribute('data-thread-perm-id') || '';
          if (!rowKey) {
            var inner = row.querySelector('[data-thread-perm-id], [data-legacy-thread-id]');
            rowKey = inner ? inner.getAttribute('data-thread-perm-id') || '' : '';
          }
          if (rowKey && cur && rowKey === cur) return; // same thread
          clearSumBarForNav(true);
        } catch (eNav) {}
      },
      true
    );
  }
  function reflowIntelToPane() {
    var root = openThreadRoot();
    if (!root || !root.getBoundingClientRect) return;
    var rr = root.getBoundingClientRect();
    var maxW = rr.width > 80 ? Math.max(120, Math.round(rr.width - 8)) : 0;
    if (!maxW) return;
    var bars = root.querySelectorAll('.ss-intel-msg');
    var i;
    for (i = 0; i < bars.length; i++) {
      if (bars[i].id === 'ss-intel-bar') continue;
      bars[i].style.maxWidth = maxW + 'px';
    }
    var hosts = root.querySelectorAll('tr.ss-intel-tr td, .ss-intel-host');
    for (i = 0; i < hosts.length; i++) {
      hosts[i].style.maxWidth = maxW + 'px';
      hosts[i].removeAttribute('data-ss-w');
    }
    var sum = document.getElementById('ss-intel-bar');
    if (sum) scheduleSumPlace(true);
  }
  function mcsFromRootText(root) {
    var chunks = [];
    function addText(node) {
      if (!node || inInboxList(node) || isOffTargetSurface(node)) return;
      var t = '';
      try {
        t = String(node.innerText || node.textContent || '');
      } catch (eT) {}
      if (t) chunks.push(t.slice(0, 8000));
    }
    if (!root) return [];
    if (isFullMessageView()) addText(document.body);
    else {
      var bodies = root.querySelectorAll ? root.querySelectorAll('div.a3s, div.ii.gt, .iA.g6, blockquote, .gmail_quote') : [];
      var i;
      var harvestedLen = 0;
      // Newest messages first so a long thread still reaches the carrier MC
      // before the harvest budget is spent on older quoted history.
      for (i = bodies.length - 1; i >= 0 && harvestedLen < 60000; i--) {
        var before = chunks.length;
        addText(bodies[i]);
        if (chunks.length > before) harvestedLen += chunks[chunks.length - 1].length;
      }
      if (!chunks.length) addText(root);
    }
    try {
      var frames = document.querySelectorAll('iframe');
      for (var f = 0; f < frames.length; f++) {
        var doc = null;
        try {
          doc = frames[f].contentDocument;
        } catch (eF) {}
        if (doc && doc.body) addText(doc.body);
      }
    } catch (eFr) {}
    var hits = findMcMatchesJoined(chunks.join('\n'));
    var out = [];
    var seen = {};
    for (var h = 0; h < hits.length; h++) {
      var mc = hits[h] && hits[h].mc;
      if (!mc || seen[mc] || shouldIgnore(mc)) continue;
      seen[mc] = true;
      out.push(mc);
    }
    return out;
  }
  var multiBarQueue = [];
  var multiBarTimer = 0;
  var multiCarrierPaint = false;
  function paintOneMultiBar(msg, mcs, rate, root) {
    var host = messageHeaderHost(msg);
    if (!host) return null;
    var bar = msg.querySelector('.ss-intel-msg');
    if (bar && bar.id === 'ss-intel-bar') bar = null;
    if (!bar) {
      bar = el('div', 'ss-intel-msg ss-v1-host');
      host.appendChild(bar);
    } else if (bar.parentNode !== host) {
      host.appendChild(bar);
    }
    fillMsgBar(bar, msg, mcs, rate);
    bar._ssNav = { key: sumThreadKey(root), hash: String(location.hash || '') };
    return bar;
  }
  function scheduleMultiBarDrain() {
    if (multiBarTimer || !multiBarQueue.length) return;
    multiBarTimer = setTimeout(drainMultiBars, 32);
  }
  function drainMultiBars() {
    multiBarTimer = 0;
    if (isPaused() || document.hidden) {
      multiBarQueue = [];
      return;
    }
    if (scrollBusy()) {
      scheduleMultiBarDrain();
      return;
    }
    var n = 0;
    while (multiBarQueue.length && n < 4) {
      var job = multiBarQueue.shift();
      if (!job || !job.msg || !job.msg.isConnected) continue;
      paintOneMultiBar(job.msg, job.mcs, job.rate, job.root);
      n++;
    }
    if (multiBarQueue.length) scheduleMultiBarDrain();
    else {
      try {
        reflowIntelToPane();
      } catch (eMulti) {}
    }
  }
  function paintBar() {
    bumpCutEpoch();
    syncModeClass();
    multiCarrierPaint = false;
    if (isPaused()) return;
    var sumMode = summaryMode();
    if (!sumMode) dropNode(document.getElementById('ss-intel-bar'));
    var root = openThreadRoot();
    if (sumMode && sumNavBlocks(root)) {
      dropNode(document.getElementById('ss-intel-bar'));
      dropThreadIntelBars();
      return;
    }
    if (!root || threadAnchorGone(root)) {
      dropClosedThreadBars();
      clearIntel(document);
      if (lookupMcNum) paintMcLookupBar();
      return;
    }
    var msgs = threadScanMessages(root);
    var wrapList = root.querySelectorAll('.hwy-mc-wrap[data-hwy-mc]');
    var wi;
    for (wi = 0; wi < wrapList.length; wi++) {
      var wrapMsg = messageRoot(wrapList[wi]);
      if (wrapMsg && msgs.indexOf(wrapMsg) < 0) msgs.push(wrapMsg);
    }
    if (!msgs.length) {
      var wrapOnly = root.querySelector('.hwy-mc-wrap');
      var fromWrap = wrapOnly && messageRoot(wrapOnly);
      if (fromWrap) msgs = [fromWrap];
    }
    var keep = [];
    var i;
    learnMcsFromThread(root);
    unwrapCutSnippetBadges(root);
    var rateMap = senderRateMap(root);
    var subjMcs = mcsInMessage(threadSubjectIn(root), true);
    var sumItems = [];
    var sumSeen = {};
    var perMsgMcs = [];
    for (i = 0; i < msgs.length; i++) {
      var msg = msgs[i];
      var mcs = barMcsForMessage(msg);
      if (i === msgs.length - 1 && subjMcs.length && !mcs.length) {
        mcs = subjMcs.slice();
      }
      if (sumMode) {
        // One bar for the thread: every MC once. Card data comes from the newest email that mentions
        // it (scan list is newest first); the order key is the OLDEST email that mentions it.
        var um = uniqMcs(mcs);
        var si;
        for (si = 0; si < um.length; si++) {
          var seenIt = sumSeen[um[si]];
          if (seenIt) {
            if (seenIt.pos !== msg && msg.compareDocumentPosition(seenIt.pos) & 4) {
              seenIt.pos = msg;
              seenIt.pk = si;
            }
            continue;
          }
          seenIt = { mc: um[si], msg: msg, rate: rateForBarMessage(msg, rateMap), pos: msg, pk: si };
          sumSeen[um[si]] = seenIt;
          sumItems.push(seenIt);
        }
        perMsgMcs.push({ msg: msg, mcs: uniqMcs(mcs) });
        continue;
      }
      var host = messageHeaderHost(msg);
      var bar = msg.querySelector('.ss-intel-msg');
      if (!mcs.length || !host) {
        if (bar) dropNode(bar);
        var emptyHost = msg.querySelector('tr.ss-intel-tr, .ss-intel-host');
        if (emptyHost && !emptyHost.querySelector('.ss-intel-msg')) dropNode(emptyHost);
        continue;
      }
      if (!bar) {
        bar = el('div', 'ss-intel-msg ss-v1-host');
        host.appendChild(bar);
      } else if (bar.parentNode !== host) {
        host.appendChild(bar);
      }
      fillMsgBar(bar, msg, mcs, rateForBarMessage(msg, rateMap));
      keep.push(bar);
    }
    if (sumMode) {
      // Oldest mention first: order by the first email in the thread that mentions each MC,
      // then by position inside that email.
      sumItems.forEach(function (it, k) {
        it.k = k;
      });
      sumItems.sort(function (a, b) {
        if (a.pos === b.pos) return a.pk - b.pk || a.k - b.k;
        return a.pos.compareDocumentPosition(b.pos) & 4 ? -1 : 1;
      });
      sumItems = sumItems.filter(function (it) {
        return !threadCutSnippetMc(it.mc);
      });
      if (!sumItems.length) {
        var harvested = mcsFromRootText(root);
        var hi;
        for (hi = 0; hi < harvested.length; hi++) {
          sumItems.push({
            mc: harvested[hi],
            msg: msgs[msgs.length - 1] || root,
            rate: null,
            pos: msgs[msgs.length - 1] || root,
            pk: hi
          });
        }
      }
      // 2026.50.2.8: 2+ distinct carrier MCs in this thread -> per-email bars (like "Per-email badges"),
      // no summary bar. 0 or 1 -> the single summary bar as before.
      // view=lg is one original message with no per-email host. A second MC in the quoted history
      // used to switch to a per-email bar on <body>, and the stray sweep then removed that bar.
      var multiCarrier = sumItems.length >= 2 && !isFullMessageView();
      multiCarrierPaint = multiCarrier;
      if (multiCarrier) {
        dropNode(document.getElementById('ss-intel-bar'));
        var paintedMulti = 0;
        multiBarQueue = [];
        for (var pm = 0; pm < perMsgMcs.length; pm++) {
          var pmsg = perMsgMcs[pm].msg;
          var pmcs = perMsgMcs[pm].mcs.filter(function (mc) {
            return !threadCutSnippetMc(mc);
          });
          var pbar = pmsg.querySelector('.ss-intel-msg');
          if (pbar && pbar.id === 'ss-intel-bar') pbar = null;
          if (!pmcs.length) {
            if (pbar) dropNode(pbar);
            continue;
          }
          // Off-screen messages keep an existing bar and get a new one after the visible rows.
          if (!msgInViewport(pmsg)) {
            if (pbar) {
              keep.push(pbar);
              paintedMulti++;
            } else {
              multiBarQueue.push({ msg: pmsg, mcs: pmcs, rate: rateForBarMessage(pmsg, rateMap), root: root });
            }
            continue;
          }
          var painted = paintOneMultiBar(pmsg, pmcs, rateForBarMessage(pmsg, rateMap), root);
          if (painted) {
            keep.push(painted);
            paintedMulti++;
          }
        }
        if (multiBarQueue.length) scheduleMultiBarDrain();
        if (!paintedMulti && !multiBarQueue.length) {
          var fallbackBar = paintSummaryBar(root, sumItems, latestOutsideSender(root));
          if (fallbackBar) keep.push(fallbackBar);
        }
      } else {
        var sumBar = paintSummaryBar(root, sumItems, latestOutsideSender(root));
        if (sumBar) keep.push(sumBar);
      }
    }
    root.querySelectorAll('.ss-intel-msg').forEach(function (n) {
      if (keep.indexOf(n) >= 0) return;
      // A multi-carrier paint keeps bars on messages that are still in this thread,
      // including rows that are off screen until the next visible pass.
      if (multiCarrierPaint) {
        var hostMsg = messageRoot(n);
        if (hostMsg && root.contains(hostMsg)) return;
      }
      dropNode(n);
    });
    root.querySelectorAll('tr.ss-intel-tr, .ss-intel-host').forEach(function (n) {
      if (!n.querySelector('.ss-intel-msg')) dropNode(n);
    });
    wrapRatesInOpenThread();
    try {
      reflowIntelToPane();
    } catch (eReflow) {}
  }

  function isSkippable(node) {
    var eln = node.parentElement;
    if (!eln) return true;
    if (
      eln.closest(
        'tr.zA, .hwy-mc-wrap, .ss-rate-wrap, .ss-intel-msg, #ss-intel-bar, #ss-hwy-c411-panel, #ss-ss-callout, .ss-fast-tip, mark.ss-eq-hi'
      )
    ) {
      return true;
    }
    var tag = eln.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT') return true;
    if (eln.isContentEditable) return true;
    if (isOffTargetSurface(eln)) return true;
    return false;
  }

  var SKIP_WALK = /gmail_quote|gmail_extra|gmail_attr|(?:^|\s)adL(?:\s|$)/;
  // ---- Joined inline text: read an MC like "MC: 123456" as one number even when the email's HTML splits it
  // across <span>/<b> tags or puts nbsp / zero-width characters between digits (signature pills).
  var SS_BLOCK_TAGS = /^(ADDRESS|ARTICLE|ASIDE|BLOCKQUOTE|BR|CENTER|DD|DIV|DL|DT|FIELDSET|FIGCAPTION|FIGURE|FOOTER|FORM|H[1-6]|HEADER|HR|LI|MAIN|OL|P|PRE|SECTION|TR|UL)$/;
  var SS_ZW_CHARS = /[\u200b\u200c\u200d\u2060\ufeff]/;
  // Separators allowed INSIDE one MC number: nbsp and zero-width only (a normal space still separates).
  var MC_DSEP = '[\\u00a0\\u2007\\u202f\\u200b\\u200c\\u200d\\u2060\\ufeff]?';
  var MC_DIGITS_JOINED = '[0-9](?:' + MC_DSEP + '[0-9]){3,7}';
  var MC_RE_JOIN = new RegExp('\\bMC' + MC_GAP + MC_FILL + MC_GAP + '(' + MC_DIGITS_JOINED + ')(?!' + MC_DSEP + '[0-9])', 'gi');
  var MC_AFTER_RE_JOIN = new RegExp('\\b(' + MC_DIGITS_JOINED + ')' + MC_GAP + 'MC\\b', 'gi');
  var SS_OWN_UI = '.hwy-mc-wrap, .ss-rate-wrap, .ss-intel-msg, #ss-intel-bar, #ss-hwy-c411-panel, #ss-ss-callout, .ss-fast-tip, mark.ss-eq-hi';

  function ssDigitsOf(raw) {
    return String(raw || '').replace(/[^0-9]/g, '');
  }
  // One "line": consecutive text nodes separated only by inline tags. Breaks at <br>, block tags,
  // table cells/rows and quoted-text boundaries. Our own UI and editable boxes are left out.
  function inlineRuns(root) {
    return mergeDigitRuns(inlineRunsRaw(root));
  }
  function inlineRunsRaw(root) {
    var runs = [];
    var cur = null;
    function brk() {
      cur = null;
    }
    function walk(node, isRoot) {
      if (!node) return;
      if (node.nodeType === 1) {
        var cls = node.className ? String(node.className) : '';
        if (!isRoot && SKIP_WALK.test(cls)) {
          brk();
          return;
        }
        var tag = node.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT') return;
        if (node.isContentEditable) {
          brk();
          return;
        }
        if (!isRoot && node.matches && node.matches(SS_OWN_UI)) {
          brk();
          return;
        }
        var block = SS_BLOCK_TAGS.test(tag);
        if (block) brk();
        var kids = node.childNodes;
        for (var i = 0; i < kids.length; i++) walk(kids[i], false);
        if (block) brk();
        return;
      }
      if (node.nodeType === 3 && node.nodeValue) {
        if (isSkippable(node)) return;
        if (!cur) {
          cur = [];
          runs.push(cur);
        }
        cur.push(node);
      }
    }
    walk(root, true);
    return runs;
  }
  // 2026.50.2.4: a line break (<br>, next <p>/<div>) or a plain space between the digits of one MC
  // ("MC: 1234<br>56") split the number, and the first piece ("1234") was wrapped / shown in the bar.
  // Join neighbouring runs when the left run ends in digits and the right run starts with digits and
  // the digits together make 4-8 (one MC). 9+ digits together (MC then a rate) stay separate, as before.
  var SS_TRAIL_DIGITS = /[0-9](?:[\u00a0\u2007\u202f ]?[0-9])*[\s\u00a0\u2007\u202f]*$/;
  var SS_LEAD_DIGITS = /^[\s\u00a0\u2007\u202f]*[0-9](?:[\u00a0\u2007\u202f ]?[0-9])*/;
  function mergeDigitRuns(runs) {
    var out = [];
    for (var i = 0; i < runs.length; i++) {
      var run = runs[i];
      if (out.length) {
        var prev = out[out.length - 1];
        var pt = joinRun(prev).text;
        var nt = joinRun(run).text;
        var a = pt.match(SS_TRAIL_DIGITS);
        var b = nt.match(SS_LEAD_DIGITS);
        if (a && b) {
          var total = normMc(ssDigitsOf(a[0]) + ssDigitsOf(b[0]));
          if (total.length >= 4 && total.length <= 8) {
            out[out.length - 1] = prev.concat(run);
            continue;
          }
        }
      }
      out.push(run);
    }
    return out;
  }
  // Joined text of one run + a map from joined index to {node, off}. Zero-width characters are dropped.
  function joinRun(nodes) {
    var text = '';
    var map = [];
    for (var k = 0; k < nodes.length; k++) {
      var v = nodes[k].nodeValue || '';
      for (var j = 0; j < v.length; j++) {
        var ch = v.charAt(j);
        if (SS_ZW_CHARS.test(ch)) continue;
        text += ch;
        map.push({ node: nodes[k], off: j });
      }
    }
    return { text: text, map: map, nodes: nodes };
  }
  function joinedTextOf(root, max) {
    var runs = inlineRuns(root);
    var out = [];
    var len = 0;
    for (var i = 0; i < runs.length && len < (max || 16000); i++) {
      var t = joinRun(runs[i]).text;
      out.push(t);
      len += t.length + 1;
    }
    return out.join('\n');
  }
  // Ignored-MC occurrences in a joined line: [{s, e, ig}] over the digit characters.
  function ignoredOccurrences(text) {
    var ign = loadIgnoreList().slice();
    var out = [];
    if (!ign.length) return out;
    var rx = /[0-9](?:[\u00a0\u2007\u202f]?[0-9])*/g;
    var m;
    while ((m = rx.exec(text))) {
      var n = normMc(ssDigitsOf(m[0]));
      var e = m.index + m[0].length;
      var cont = mcContinuationEnd(text, e, m[0]);
      if (cont > e) {
        var n2 = normMc(ssDigitsOf(text.slice(m.index, cont)));
        if (ign.indexOf(n2) >= 0) {
          out.push({ s: m.index, e: cont, ig: n2 });
          rx.lastIndex = cont;
          continue;
        }
      }
      if (ign.indexOf(n) < 0) continue;
      out.push({ s: m.index, e: e, ig: n });
    }
    return out;
  }
  // Fragment rule: a candidate that is only a piece of an ignored MC written on the same line
  // (for example "1234" read out of "MC: 1234|56"). Exact equality is handled by shouldIgnore.
  var SS_INSEP = /^[\u00a0\u2007\u202f]$/;
  function isDigitCh(c) {
    return c >= '0' && c <= '9';
  }
  // Does the number matched at [digitStart, digitEnd) continue (after inline separators) in a
  // neighbouring text node of the same line? Then this match is only a piece of a longer number.
  function continuesAcrossNodes(jr, digitStart, digitEnd) {
    var map = jr.map;
    var last = map[digitEnd - 1];
    var first = map[digitStart];
    if (!last || !first) return false;
    var k;
    // forward
    var pos = last.off + 1;
    var v = last.node.nodeValue || '';
    while (pos < v.length && SS_INSEP.test(v.charAt(pos))) pos++;
    if (pos < v.length) {
      if (isDigitCh(v.charAt(pos))) return true;
    } else {
      for (k = digitEnd; k < map.length; k++) {
        var c = jr.text.charAt(k);
        if (SS_INSEP.test(c)) continue;
        if (isDigitCh(c) && map[k].node !== last.node) return true;
        break;
      }
    }
    // backward
    pos = first.off - 1;
    v = first.node.nodeValue || '';
    while (pos >= 0 && SS_INSEP.test(v.charAt(pos))) pos--;
    if (pos >= 0) {
      if (isDigitCh(v.charAt(pos))) return true;
    } else {
      for (k = digitStart - 1; k >= 0; k--) {
        var c2 = jr.text.charAt(k);
        if (SS_INSEP.test(c2)) continue;
        if (isDigitCh(c2) && map[k].node !== first.node) return true;
        break;
      }
    }
    return false;
  }
  function isIgnoredFragment(text, digitStart, digitEnd, mc) {
    var occ = ignoredOccurrences(text);
    for (var i = 0; i < occ.length; i++) {
      if (occ[i].ig === mc) continue;
      if (digitStart >= occ[i].s && digitEnd <= occ[i].e) return true;
    }
    return false;
  }
  // The number this piece belongs to (joined across inline tags) is itself MC-sized (4-8 digits),
  // or contains an ignored MC: then the joined pass owns it. A longer run (9+ digits, e.g. an MC
  // followed by a rate in the next <span>) is not one MC, so the piece keeps its badge as before.
  function joinedPieceIsPartOfMc(text, ds, de) {
    var a = ds;
    var b = de;
    while (a > 0 && (isDigitCh(text.charAt(a - 1)) || (SS_INSEP.test(text.charAt(a - 1)) && a > 1 && isDigitCh(text.charAt(a - 2))))) a--;
    while (b < text.length && (isDigitCh(text.charAt(b)) || (SS_INSEP.test(text.charAt(b)) && isDigitCh(text.charAt(b + 1))))) b++;
    var digits = ssDigitsOf(text.slice(a, b));
    var n = normMc(digits);
    if (n.length >= 4 && n.length <= 8) return true;
    var ign = loadIgnoreList().slice();
    for (var i = 0; i < ign.length; i++) if (ign[i] && digits.indexOf(ign[i]) >= 0) return true;
    return false;
  }
  function nodeFragmentIgnored(node, mc) {
    if (!node || !node.parentNode) return false;
    // 2026.50.2.4: look at the whole message body so a number split by <br> / next <p> is seen whole.
    var qRoot = node.parentElement && node.parentElement.closest('.gmail_quote, .gmail_extra, blockquote.gmail_quote');
    var runs = inlineRuns(
      qRoot ||
        node.parentNode.closest('div.a3s, div.ii.gt') ||
        node.parentNode.closest('p, li, td, th, blockquote, div') ||
        node.parentNode
    );
    for (var r = 0; r < runs.length; r++) {
      if (runs[r].indexOf(node) < 0) continue;
      var jr = joinRun(runs[r]);
      var hits = findMcMatchesJoined(jr.text);
      // candidate appears as a full MC on this line -> not a fragment
      for (var h = 0; h < hits.length; h++) if (hits[h].mc === mc) return false;
      var rx = new RegExp('(^|[^0-9])0*' + mc, 'g');
      var m;
      while ((m = rx.exec(jr.text))) {
        var ds = m.index + m[1].length;
        var de = ds + mc.length;
        if (isIgnoredFragment(jr.text, ds, de, mc)) return true;
        if (continuesAcrossNodes(jr, ds, de) && joinedPieceIsPartOfMc(jr.text, ds, de)) return true;
      }
      return false;
    }
    return false;
  }
  // Digits right after [digitEnd] separated only by spaces / line breaks (from joinedTextOf '\n').
  // Returns the new end index if piece + continuation together is 4-8 digits, else -1.
  var SS_CONT_RE = /^[\s\u00a0\u2007\u202f]+([0-9](?:[\u00a0\u2007\u202f]?[0-9])*)(?![0-9])/;
  function mcContinuationEnd(text, digitEnd, pieceDigits) {
    var m = SS_CONT_RE.exec(String(text || '').slice(digitEnd));
    if (!m) return -1;
    var total = normMc(ssDigitsOf(pieceDigits) + ssDigitsOf(m[1]));
    if (total.length < 4 || total.length > 8) return -1;
    return digitEnd + m[0].length;
  }
  // "MC: 13<br>7469": the piece before the break is too short (1-3 digits) for the MC regex. When the
  // digits after the space / line break complete one MC (4-8 digits), read the whole number.
  var MC_RE_SHORT = new RegExp('\\bMC' + MC_GAP + MC_FILL + MC_GAP + '([0-9]{1,3})(?![0-9])', 'gi');
  function findMcMatchesJoined(text) {
    var s = String(text || '');
    var out = [];
    function addShortPrefix() {
      MC_RE_SHORT.lastIndex = 0;
      var m;
      while ((m = MC_RE_SHORT.exec(s))) {
        var raw = m[1];
        var digitStart = m.index + m[0].lastIndexOf(raw);
        var digitEnd = digitStart + raw.length;
        var cont = mcContinuationEnd(s, digitEnd, raw);
        if (cont <= digitEnd) continue;
        var piece = ssDigitsOf(raw) + ssDigitsOf(s.slice(digitEnd, cont));
        var mc = normMc(piece);
        if (!mc || mc.length < 4 || shouldIgnore(mc)) continue;
        if (isFalseMcNumber(s, digitStart, cont, piece)) continue;
        var start = m.index;
        var end = m.index + m[0].length + (cont - digitEnd);
        var overlap = false;
        for (var i = 0; i < out.length; i++) {
          if (!(end <= out[i].start || start >= out[i].end)) {
            overlap = true;
            break;
          }
        }
        if (overlap) continue;
        out.push({ start: start, end: end, digitStart: digitStart, digitEnd: cont, mc: mc, full: s.slice(start, end) });
      }
    }
    function add(rx) {
      rx.lastIndex = 0;
      var m;
      while ((m = rx.exec(s))) {
        var raw = m[1];
        var g = m[0].lastIndexOf(raw);
        var digitStart = m.index + g;
        var digitEnd = digitStart + raw.length;
        var end = m.index + m[0].length;
        var piece = ssDigitsOf(raw);
        var cont = mcContinuationEnd(s, digitEnd, piece);
        if (cont > digitEnd) {
          piece = piece + ssDigitsOf(s.slice(digitEnd, cont));
          end += cont - digitEnd;
          digitEnd = cont;
        }
        var mc = normMc(piece);
        if (!mc || shouldIgnore(mc)) continue;
        if (isFalseMcNumber(s, digitStart, digitEnd, piece)) continue;
        if (isIgnoredFragment(s, digitStart, digitEnd, mc)) continue;
        var overlap = false;
        for (var i = 0; i < out.length; i++) {
          if (!(m.index + m[0].length <= out[i].start || m.index >= out[i].end)) {
            overlap = true;
            break;
          }
        }
        if (overlap) continue;
        out.push({ start: m.index, end: end, digitStart: digitStart, digitEnd: digitEnd, mc: mc, full: s.slice(m.index, end) });
      }
    }
    add(MC_RE_JOIN);
    add(MC_AFTER_RE_JOIN);
    addShortPrefix();
    out.sort(function (a, b) {
      return a.start - b.start;
    });
    return out;
  }
  function rangeInsideWrap(range) {
    var n = range.commonAncestorContainer;
    var eln = n && n.nodeType === 1 ? n : n && n.parentElement;
    return !!(eln && eln.closest && eln.closest('.hwy-mc-wrap'));
  }
  // Wrap a joined-text range [start, end) that may span several text nodes, keeping inline styling.
  function wrapJoinedRange(map, start, end, mc, quoted) {
    var a = map[start];
    var b = map[end - 1];
    if (!a || !b || !a.node.parentNode || !b.node.parentNode) return null;
    try {
      var range = document.createRange();
      range.setStart(a.node, a.off);
      range.setEnd(b.node, b.off + 1);
      if (rangeInsideWrap(range)) return null;
      var wrap = makeWrap('', mc, { quoted: quoted });
      var link = wrap.querySelector('.hwy-mc-link');
      var frag = range.extractContents();
      link.appendChild(frag);
      range.insertNode(wrap);
      return wrap;
    } catch (eW) {
      return null;
    }
  }
  function processJoinedRuns(root, quotedRoot, scopeText) {
    var runs = inlineRuns(root);
    for (var r = 0; r < runs.length; r++) {
      var nodes = runs[r].filter(function (n) {
        return n.parentNode && !(n.parentElement && n.parentElement.closest('.hwy-mc-wrap'));
      });
      var jr = joinRun(nodes);
      var rawLen = 0;
      for (var q = 0; q < nodes.length; q++) rawLen += (nodes[q].nodeValue || '').length;
      // Single plain text node with no zero-width characters: the older per-node pass handles it,
      // unless a plain space splits the digits ("MC: 1234 56"): then this joined pass reads it whole.
      if (nodes.length < 2 && rawLen === jr.text.length && !/[0-9] +[0-9]/.test(jr.text)) continue;
      if (!/MC/i.test(jr.text)) continue;
      var jsb = root.closest && root.closest('.iA.g6');
      var hits = findMcMatchesJoined(jr.text).filter(function (h) {
        return !dotTwinIn(h.mc, scopeText) && !(jsb && snippetIsCutOff(jsb, h.mc));
      });
      // Right to left so earlier map positions stay valid.
      for (var h = hits.length - 1; h >= 0; h--) {
        wrapJoinedRange(jr.map, hits[h].start, hits[h].end, hits[h].mc, quotedRoot || inQuoted(nodes[0]));
      }
    }
  }
  function collectTextNodes(root) {
    var all = [];
    function walk(node, isRoot) {
      if (!node || all.length >= 2500) return;
      if (node.nodeType === 1) {
        var cls = node.className ? String(node.className) : '';
        if (!isRoot && SKIP_WALK.test(cls)) return;
        var tag = node.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT') return;
        if (node.isContentEditable) return;
        var kids = node.childNodes;
        var i;
        for (i = 0; i < kids.length; i++) walk(kids[i], false);
        return;
      }
      if (node.nodeType === 3 && node.nodeValue) {
        if (isSkippable(node)) return;
        all.push(node);
      }
    }
    walk(root, true);
    return all;
  }

  function wrapHits(textNode, hits, quoted) {
    var text = textNode.nodeValue;
    var parent = textNode.parentNode;
    if (!parent || !hits.length) return;
    var last = 0;
    var frag = document.createDocumentFragment();
    hits.forEach(function (h) {
      if (h.start > last) frag.appendChild(document.createTextNode(text.slice(last, h.start)));
      frag.appendChild(makeWrap(h.full, h.mc, { quoted: quoted }));
      last = h.end;
    });
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    parent.replaceChild(frag, textNode);
  }

  function wrapBetween(root, a, b) {
    var wraps = root.querySelectorAll ? root.querySelectorAll('.hwy-mc-wrap') : [];
    var k;
    for (k = 0; k < wraps.length; k++) {
      var w = wraps[k];
      if (a.compareDocumentPosition(w) & 4 && w.compareDocumentPosition(b) & 4) return true;
    }
    return false;
  }
  var scanMemo = {};
  var scanMemoKeys = [];
  function scanMemoKey(root) {
    var host = root.closest ? root.closest('[data-message-id],[data-legacy-message-id]') : null;
    var id = host && (host.getAttribute('data-message-id') || host.getAttribute('data-legacy-message-id'));
    if (!id) return '';
    var len = 0;
    try {
      len = String(root.textContent || '').length;
    } catch (eLen) {}
    return id + '|' + len;
  }
  function processScope(root) {
    if (!root || skipScanNode(root)) return;
    var hasWrap = root.querySelector && root.querySelector('.hwy-mc-wrap');
    if (hasWrap && root.getAttribute && root.getAttribute('data-ss-scanned') === '1') return;
    var memoKey = hasWrap ? '' : scanMemoKey(root);
    if (memoKey && scanMemo[memoKey]) {
      if (root.setAttribute) root.setAttribute('data-ss-scanned', '1');
      return;
    }
    var quotedRoot = inQuoted(root);
    var scopeText = '';
    try {
      scopeText = String(root.textContent || '').slice(0, 20000);
    } catch (eScope) {}
    processJoinedRuns(root, quotedRoot, scopeText);
    var all = collectTextNodes(root);
    var i;
    for (i = 0; i < all.length; i++) {
      var n = all[i];
      if (!n.nodeValue) continue;
      if (n.parentElement && n.parentElement.closest('.hwy-mc-wrap')) continue;
      if (!MC_TEST.test(n.nodeValue) && !MC_AFTER_TEST.test(n.nodeValue)) continue;
      var hits = findMcMatches(n.nodeValue).filter(function (h) {
        return !dotTwinIn(h.mc, scopeText) && !nodeFragmentIgnored(n, h.mc) && !(n.parentElement && n.parentElement.closest('.iA.g6') && snippetIsCutOff(n.parentElement.closest('.iA.g6'), h.mc));
      });
      if (!hits.length) continue;
      wrapHits(n, hits, quotedRoot || inQuoted(n));
    }
    all = collectTextNodes(root);
    for (i = 0; i < all.length; i++) {
      var a = all[i];
      if (!MC_END.test(a.nodeValue || '')) continue;
      var b = null;
      var j;
      for (j = i + 1; j < all.length; j++) {
        var nxt = String(all[j].nodeValue || '');
        if (!nxt || MC_PUNCT.test(nxt)) continue;
        b = all[j];
        break;
      }
      if (!b) continue;
      var nm = String(b.nodeValue || '').match(MC_NEXT);
      if (!nm) continue;
      var mc2 = normMc(nm[1]);
      if (!mc2 || shouldIgnore(mc2) || dotTwinIn(mc2, scopeText) || nodeFragmentIgnored(b, mc2)) continue;
      if (b.parentElement && b.parentElement.closest('.hwy-mc-wrap')) continue;
      if (wrapBetween(root, a, b)) continue;
      var ctx2 = String(a.nodeValue || '') + String(b.nodeValue || '');
      var d2 = String(a.nodeValue || '').length + (nm[0].length - nm[1].length);
      if (d2 >= 0 && isFalseMcNumber(ctx2, d2, d2 + nm[1].length, nm[1])) continue;
      if (b.parentElement && b.parentElement.closest('.iA.g6') && snippetIsCutOff(b.parentElement.closest('.iA.g6'), mc2)) continue;
      var parentB = b.parentNode;
      if (!parentB) continue;
      var after = b.nodeValue.slice(nm[0].length);
      var frag2 = document.createDocumentFragment();
      var lead2 = nm[0].slice(0, nm[0].length - nm[1].length);
      if (lead2) frag2.appendChild(document.createTextNode(lead2));
      frag2.appendChild(makeWrap(nm[1], mc2, { quoted: quotedRoot || inQuoted(b) }));
      if (after) frag2.appendChild(document.createTextNode(after));
      parentB.replaceChild(frag2, b);
    }
    all = collectTextNodes(root);
    for (i = 0; i < all.length; i++) {
      var na = all[i];
      var numM = String(na.nodeValue || '').match(NUM_END);
      if (!numM) continue;
      var nb = null;
      for (j = i + 1; j < all.length; j++) {
        var nxt2 = String(all[j].nodeValue || '');
        if (!nxt2 || MC_PUNCT.test(nxt2)) continue;
        nb = all[j];
        break;
      }
      if (!nb || !MC_ONLY.test(nb.nodeValue || '')) continue;
      // That "MC" already belongs to another wrapped number ("12345 MC 67890").
      if (nb.parentElement && nb.parentElement.closest('.hwy-mc-wrap')) continue;
      if (wrapBetween(root, na, nb)) continue;
      var mc3 = normMc(numM[1]);
      if (!mc3 || shouldIgnore(mc3) || dotTwinIn(mc3, scopeText) || nodeFragmentIgnored(na, mc3)) continue;
      if (na.parentElement && na.parentElement.closest('.hwy-mc-wrap')) continue;
      var ctx3 =
        (i > 0 ? String(all[i - 1].nodeValue || '') : '') +
        String(na.nodeValue || '') +
        String(nb.nodeValue || '');
      var d3 = ctx3.lastIndexOf(numM[1]);
      if (d3 >= 0 && isFalseMcNumber(ctx3, d3, d3 + numM[1].length, numM[1])) continue;
      if (na.parentElement && na.parentElement.closest('.iA.g6') && snippetIsCutOff(na.parentElement.closest('.iA.g6'), mc3)) continue;
      var parentA = na.parentNode;
      if (!parentA) continue;
      var before = na.nodeValue.slice(0, numM.index);
      var frag3 = document.createDocumentFragment();
      if (before) frag3.appendChild(document.createTextNode(before));
      // Wrap only the number; the email's own "MC" text stays where it is.
      frag3.appendChild(makeWrap(numM[1], mc3, { quoted: quotedRoot || inQuoted(na) }));
      var gap3 = numM[0].slice(numM[1].length);
      if (gap3) frag3.appendChild(document.createTextNode(gap3));
      parentA.replaceChild(frag3, na);
    }
    maybeWrapBareMcReply(root);
    var wrapped = root.querySelector && root.querySelector('.hwy-mc-wrap');
    var blob = '';
    try {
      blob = String(root.textContent || '');
    } catch (e1) {}
    if (blob.length > 8000) blob = blob.slice(0, 8000);
    var maybeMc = MC_TEST.test(blob) || MC_AFTER_TEST.test(blob);
    if (root.setAttribute && (wrapped || !maybeMc)) root.setAttribute('data-ss-scanned', '1');
    if (memoKey && !wrapped && !maybeMc && !scanMemo[memoKey]) {
      scanMemo[memoKey] = 1;
      scanMemoKeys.push(memoKey);
      if (scanMemoKeys.length > 400) delete scanMemo[scanMemoKeys.shift()];
    }
  }
  function parseRateNum(raw, isK) {
    var n = Number(String(raw || '').replace(/,/g, ''));
    if (!isFinite(n) || n <= 0) return null;
    if (isK) n = n * 1000;
    if (n < 100 || n >= 50000) return null;
    return Math.round(n);
  }
  function bareRateInText(s) {
    var t = String(s || '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!t || t.length > 80) return null;
    var m = t.match(BARE_RATE_REPLY);
    if (!m) return null;
    return parseRateNum(m[1], false);
  }
  function rateAfterIsUnit(text, end) {
    return /^\s*(?:lbs?|pounds?|kgs?|kilos?|mi(?:les?)?|kms?)\b/i.test(String(text || '').slice(end));
  }
  function rateContextReject(text, start, end) {
    var pre = String(text || '')
      .slice(Math.max(0, start - 70), start)
      .replace(/\s+/g, ' ');
    var post = String(text || '')
      .slice(end, end + 36)
      .replace(/\s+/g, ' ');
    if (/\b(?:trailer|cargo|equipment|declared|insured|unit|load)?\s*value\s*(?:is|of|:|=)?\s*$/i.test(pre)) {
      return true;
    }
    if (/\b(?:worth|valued\s+at)\s*$/i.test(pre)) return true;
    if (/\b(?:insurance|insured|coverage|deductible|bipd|motor\s+truck\s+cargo)\b\s*$/i.test(pre)) return true;
    if (/^\s*(?:coverage|deductible|insurance|liability|limit)\b/i.test(post)) return true;
    return false;
  }
  function parseDollarBody(body) {
    var t = String(body || '')
      .replace(/\s+/g, '')
      .replace(/^\$/, '')
      .replace(/\$$/, '');
    if (/^\d{1,3}(\.\d{3})+$/.test(t)) return parseRateNum(t.replace(/\./g, ''), false);
    if (/^\d{1,3}(,\d{3})+(?:\.\d{1,2})?$/.test(t)) {
      return parseRateNum(t.replace(/,/g, '').replace(/\.\d{1,2}$/, ''), false);
    }
    var cents = t.match(/^(\d{3,8})\.(\d{1,2})$/);
    if (cents) return parseRateNum(cents[1], false);
    if (/^\d{3,8}$/.test(t)) return parseRateNum(t, false);
    return null;
  }
  function findRateMatches(text) {
    var s = String(text || '');
    var out = [];
    function addHit(start, end, full, n) {
      if (n == null || rateAfterIsUnit(s, end) || rateContextReject(s, start, end)) return;
      var i;
      for (i = 0; i < out.length; i++) {
        if (!(end <= out[i].start || start >= out[i].end)) return;
      }
      out.push({ start: start, end: end, full: full, n: n });
    }
    var dollarRe =
      /\$\s*(\d{1,3}(?:[.,]\d{3})+|\d{3,8})(?:\.\d{1,2})?|(\d{1,3}(?:[.,]\d{3})+|\d{3,8})(?:\.\d{1,2})?\s*\$/g;
    var kRe = /\$?\s*([1-9]\d?(?:\.\d{1,2})?)\s*[kK](?:\s*\$)?(?![A-Za-z])/g;
    var m;
    while ((m = dollarRe.exec(s))) {
      addHit(m.index, m.index + m[0].length, m[0], parseDollarBody(m[0]));
    }
    while ((m = kRe.exec(s))) {
      addHit(m.index, m.index + m[0].length, m[0], parseRateNum(m[1], true));
    }
    out.sort(function (a, b) {
      return a.start - b.start;
    });
    return out;
  }
  function messageMcForRates(root) {
    var msg = messageRoot(root) || root;
    var mcs = mcsInMessage(msg, true);
    var i;
    for (i = 0; i < mcs.length; i++) {
      if (!shouldIgnore(mcs[i])) return mcs[i];
    }
    mcs = mcsFromMessageText(msg);
    for (i = 0; i < mcs.length; i++) {
      if (!shouldIgnore(mcs[i])) return mcs[i];
    }
    var from = messageFromAddr(msg);
    var tid = gmailThreadId(openThreadRoot() || msg);
    var assigned = isSelfOrCoworkerAddr(from)
      ? assignedMcsForTeamMessage(msg, tid)
      : assignedMcsForAddr(from, tid);
    for (i = 0; i < assigned.length; i++) {
      if (!shouldIgnore(assigned[i])) return assigned[i];
    }
    return '';
  }
  function addrFromQuoteAttr(attr) {
    if (!attr) return '';
    var a = attr.querySelector && attr.querySelector('a[href^="mailto:"]');
    if (a) {
      var href = String(a.getAttribute('href') || '')
        .replace(/^mailto:/i, '')
        .split('?')[0];
      if (href.indexOf('@') >= 0) return href;
    }
    var em =
      attr.querySelector &&
      (attr.querySelector('[email]') || attr.querySelector('[data-hovercard-id]'));
    if (em) {
      var v = em.getAttribute('email') || em.getAttribute('data-hovercard-id') || '';
      if (v.indexOf('@') >= 0) return v;
    }
    var m = String(attr.textContent || '').match(
      /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/
    );
    return m ? m[0] : '';
  }
  function quoteAuthorAddr(el) {
    if (!el || !el.closest) return '';
    var q = el.closest('blockquote.gmail_quote, div.gmail_quote, .gmail_extra');
    if (!q) return '';
    var attr = null;
    if (q.tagName === 'BLOCKQUOTE') {
      var prev = q.previousElementSibling;
      if (prev && /(^|\s)gmail_attr(\s|$)/.test(prev.className || '')) attr = prev;
      if (!attr && q.parentElement) {
        var kids = q.parentElement.children;
        var k;
        for (k = 0; k < kids.length; k++) {
          if (kids[k] === q) break;
          if (/(^|\s)gmail_attr(\s|$)/.test(kids[k].className || '')) attr = kids[k];
        }
      }
    }
    if (!attr && q.querySelector) attr = q.querySelector('.gmail_attr');
    return addrFromQuoteAttr(attr);
  }
  function skipTeamRateNode(n, teamMsg) {
    var el = n && n.parentElement;
    if (!el || !el.closest) return true;
    if (el.closest('.hwy-mc-wrap, .ss-rate-wrap, .gmail_attr')) return true;
    var quoted = el.closest('.gmail_quote, .gmail_extra, blockquote.gmail_quote');
    if (!quoted) return !!teamMsg;
    var qFrom = quoteAuthorAddr(el);
    if (!qFrom) return !!teamMsg;
    return isSelfOrCoworkerAddr(qFrom);
  }
  function rateMcFromOwnScope(root) {
    var msg = messageRoot(root);
    var card = msg && msg.querySelector && msg.querySelector('.ss-intel-card[data-ss-mc]');
    if (card) return card.getAttribute('data-ss-mc') || '';
    // Inside an email with no MC of its own: only borrow from emails by the same sender.
    var from = msg ? normEmail(messageFromAddr(msg)) : '';
    if (msg && !from) return '';
    // Outside a single message (for example the subject line), only use the open thread's cards,
    // and only when they all name the same MC.
    var thread = openThreadRoot();
    if (!thread || !thread.contains || !thread.contains(root)) return '';
    var cards = thread.querySelectorAll('.ss-intel-card[data-ss-mc]');
    var only = '';
    var i;
    for (i = 0; i < cards.length; i++) {
      var one = cards[i].getAttribute('data-ss-mc') || '';
      if (!one) continue;
      if (from && normEmail(messageFromAddr(messageRoot(cards[i]))) !== from) continue;
      if (only && one !== only) return '';
      only = one;
    }
    return only;
  }
  function wrapRatesInScope(root) {
    if (!root || !root.querySelector) return;
    if (skipScanNode(root)) return;
    var mc = messageMcForRates(root) || rateMcFromOwnScope(root);
    // No MC for this email or thread: leave the rate unlinked instead of borrowing a card from
    // another email on the page.
    if (!mc) return;
    var msg = messageRoot(root) || root;
    var teamMsg = isSelfOrCoworkerAddr(messageFromAddr(msg));
    var all = collectTextNodes(root);
    var i;
    for (i = 0; i < all.length; i++) {
      var n = all[i];
      if (
        !n.nodeValue ||
        (n.nodeValue.indexOf('$') < 0 &&
          !/\d\s*\$/.test(n.nodeValue) &&
          !/\d(?:\.\d{1,2})?\s*[kK]\b/.test(n.nodeValue))
      ) {
        continue;
      }
      if (skipTeamRateNode(n, teamMsg)) continue;
      var hits = findRateMatches(n.nodeValue);
      if (!hits.length) continue;
      var text = n.nodeValue;
      var last = 0;
      var frag = document.createDocumentFragment();
      hits.forEach(function (h) {
        if (h.start > last) frag.appendChild(document.createTextNode(text.slice(last, h.start)));
        var w = el('span', 'ss-rate-wrap', h.full);
        w.setAttribute('data-ss-rate', String(h.n));
        w.setAttribute('data-ss-rate-mc', mc);
        (function (wrapEl, amount, mcNum) {
          bindHoverTip(wrapEl, 'Copy MC + Rate');
          wrapEl.addEventListener('click', function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            clipText(copyMcRateText(mcNum, amount));
            flashCopied(wrapEl, 'Copy MC + Rate');
          });
        })(w, h.n, mc);
        frag.appendChild(w);
        last = h.end;
      });
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      n.parentNode.replaceChild(frag, n);
    }
  }
  function wrapRatesInOpenThread() {
    if (isPaused()) return;
    var root = openThreadRoot();
    if (!root || !root.querySelectorAll) return;
    var msgs = threadScanMessages(root);
    if (!msgs.length) msgs = hotMessages(root);
    var nodes = root.querySelectorAll('div.a3s, div.ii.gt, h2.hP, h2[data-thread-perm-id], .iA.g6');
    var i;
    var n = nodes.length;
    for (i = 0; i < n; i++) {
      var node = nodes[i];
      if (skipScanNode(node)) continue;
      if (!nodeInScanMessages(node, msgs) && !(node.classList && node.classList.contains('hP'))) continue;
      if (!isShown(node) && !(node.classList && node.classList.contains('hP'))) continue;
      if (node.classList && node.classList.contains('g6')) {
        var host = node.closest && (node.closest('.h7') || node.closest('div.kv'));
        if (host && isExpandedMsg(host)) continue;
      }
      wrapRatesInScope(node);
    }
  }
  function lastUnquotedRateWrap(msg) {
    if (!msg || !msg.querySelectorAll) return null;
    var wraps = msg.querySelectorAll('.ss-rate-wrap[data-ss-rate]');
    var amt = null;
    var i;
    for (i = 0; i < wraps.length; i++) {
      if (inQuoted(wraps[i])) continue;
      var n = Number(wraps[i].getAttribute('data-ss-rate'));
      if (isFinite(n) && n >= 100) amt = n;
    }
    return amt;
  }
  function latestRateInMessage(msg) {
    var wrapAmt = lastUnquotedRateWrap(msg);
    if (!isExpandedMsg(msg)) {
      var snipHits = findRateMatches(collapsedSnippetText(msg));
      if (snipHits.length) return snipHits[snipHits.length - 1].n;
      var snipBare = bareRateInText(collapsedSnippetText(msg));
      if (snipBare != null) return snipBare;
      return wrapAmt;
    }
    var t = unquotedMessageText(messageBodyBox(msg));
    var hits = findRateMatches(t);
    if (hits.length) return hits[hits.length - 1].n;
    var bare = bareRateInText(t);
    if (bare != null) return bare;
    return wrapAmt;
  }
  function senderRateMap(root) {
    var map = {};
    root = root || openThreadRoot();
    if (!root || !root.querySelectorAll) return map;
    var msgs = threadMessageNodes(root);
    var i;
    for (i = 0; i < msgs.length; i++) {
      var msg = msgs[i];
      var from = normEmail(messageFromAddr(msg));
      if (!from || isSkipCarrierAddr(from)) continue;
      var amt = latestRateInMessage(msg);
      if (amt == null) continue;
      map[from] = amt;
    }
    return map;
  }
  function subjectRateAmount() {
    var h = threadSubjectEl();
    if (!h) return null;
    var hits = findRateMatches(h.textContent || '');
    return hits.length ? hits[0].n : null;
  }
  function rateForBarMessage(msg, rateMap) {
    var own = latestRateInMessage(msg);
    var from = normEmail(messageFromAddr(msg));
    if (from && isSelfOrCoworkerAddr(from)) {
      if (own != null) return own;
      var recips = nonTeamRecipients(msg);
      if (recips.length === 1) {
        var k = normEmail(recips[0]);
        if (k && rateMap && rateMap[k] != null) return rateMap[k];
      }
      return subjectRateAmount();
    }
    if (own != null) return own;
    var sub = subjectRateAmount();
    if (sub != null) return sub;
    if (from && rateMap && rateMap[from] != null) return rateMap[from];
    return null;
  }
  function unquotedMessageText(a3s) {
    if (!a3s) return '';
    // Joined inline text (no space inserted between <span> pieces of one number), quoted text skipped.
    return joinedTextOf(a3s, 16000);
  }
  function nearbyAskedMc(a3s) {
    var quoted = a3s.querySelector && a3s.querySelector('.gmail_quote, .gmail_extra');
    if (quoted && MC_ASK.test(textCap(quoted, 1500))) return true;
    var msg = (a3s.closest && (a3s.closest('.h7') || a3s.closest('.adn'))) || null;
    if (!msg) return false;
    var n = msg.previousElementSibling;
    var hops = 0;
    while (n && hops < 8) {
      if (n.querySelector && (/\bh7\b/.test(n.className || '') || /\badn\b/.test(n.className || '') || n.querySelector('div.a3s'))) {
        return MC_ASK.test(textCap(n, 1500));
      }
      n = n.previousElementSibling;
      hops++;
    }
    return false;
  }
  function maybeWrapBareMcReply(root) {
    var a3s =
      root && root.classList && root.classList.contains('a3s')
        ? root
        : root && root.closest && root.closest('div.a3s');
    if (!a3s || a3s.querySelector('.hwy-mc-wrap')) return;
    var m = unquotedMessageText(a3s).replace(/\s+/g, ' ').trim().match(BARE_MC_REPLY);
    if (!m) return;
    var mc = normMc(m[1]);
    if (!mc || shouldIgnore(mc) || !nearbyAskedMc(a3s)) return;
    var nodes = collectTextNodes(a3s);
    var i;
    for (i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.parentElement && n.parentElement.closest('.gmail_quote, .gmail_extra, .hwy-mc-wrap')) continue;
      var hit = String(n.nodeValue || '').match(new RegExp('(?:^|\\s)(' + m[1] + ')(?:\\s|$|\\.)'));
      if (!hit) continue;
      var idx = n.nodeValue.indexOf(m[1]);
      if (idx < 0) continue;
      var parent = n.parentNode;
      if (!parent) return;
      var frag = document.createDocumentFragment();
      if (idx > 0) frag.appendChild(document.createTextNode(n.nodeValue.slice(0, idx)));
      frag.appendChild(makeWrap(m[1], mc, { quoted: false }));
      var after = n.nodeValue.slice(idx + m[1].length);
      if (after) frag.appendChild(document.createTextNode(after));
      parent.replaceChild(frag, n);
      return;
    }
  }

  function processRoot(root) {
    if (isPaused()) return;
    if (!root || !root.querySelectorAll) return;
    var subj = threadSubjectIn(root);
    if (subj && !skipScanNode(subj)) {
      processScope(subj);
      wrapRatesInScope(subj);
    }
    var hot = hotMessages(root);
    var i;
    var nowN = Math.min(hot.length, 2);
    for (i = 0; i < nowN; i++) processOneMessage(hot[i]);
    for (i = nowN; i < hot.length; i++) enqueueIdleMsg(hot[i], true);
    var all = threadMessageNodes(root);
    for (i = 0; i < all.length; i++) {
      if (hot.indexOf(all[i]) >= 0) continue;
      enqueueIdleMsg(all[i]);
    }
  }

  function pruneIdleMc(root) {
    var keep = {};
    wrapsInOpenMail(root).forEach(function (w) {
      var mc = w.getAttribute('data-hwy-mc');
      if (mc) keep[mc] = true;
    });
    try {
      var addrMap = loadAddrMcMap();
      Object.keys(addrMap).forEach(function (k) {
        var rec = addrMap[k];
        var i;
        for (i = 0; i < ((rec && rec.mcs) || []).length; i++) {
          if (rec.mcs[i]) keep[rec.mcs[i]] = true;
        }
      });
    } catch (eKeep) {}
    Object.keys(mcStore).forEach(function (mc) {
      if (keep[mc] || inflight[mc] || c411Inflight[mc] || hwyExtrasInflight[mc] || mc === lookupMcNum) return;
      delete mcStore[mc];
    });
  }
  function unwrapToText(node) {
    if (!node || !node.parentNode) return;
    // Compose and .gmail_signature are left exactly as Gmail and the signature wrote them.
    if (inComposeOrSignature(node)) return;
    var txt = '';
    var link = node.querySelector && node.querySelector('.hwy-mc-link');
    txt = (link && link.textContent) || node.textContent || '';
    node.parentNode.replaceChild(document.createTextNode(txt), node);
  }
  function unwrapGmailUi() {
    try {
      hideFastTip();
    } catch (eTip) {}
    try {
      hideEquipHi();
    } catch (eEq) {}
    try {
      var co = document.getElementById('ss-ss-callout');
      if (co) {
        stopCalloutFollow(co);
        dropNode(co);
      }
    } catch (eCo) {}
    dropNode(document.getElementById('ss-intel-bar'));
    clearIntel(document);
    document.querySelectorAll('mark.ss-eq-hi').forEach(function (n) {
      if (!inComposeOrSignature(n)) unwrapToText(n);
    });
    document.querySelectorAll('.ss-rate-wrap').forEach(function (n) {
      if (!inComposeOrSignature(n)) unwrapToText(n);
    });
    document.querySelectorAll('.hwy-mc-wrap').forEach(function (w) {
      if (inComposeOrSignature(w)) return;
      try {
        stripChips(w);
      } catch (eStrip) {}
      unwrapToText(w);
    });
    document.querySelectorAll('[data-ss-scanned]').forEach(function (n) {
      try {
        n.removeAttribute('data-ss-scanned');
      } catch (eScan) {}
    });
  }
  function applyPausedState() {
    try {
      syncModeClass();
    } catch (eMode) {}
    syncMcBadge();
    var btn = document.getElementById('ss-hwy-c411-set-btn');
    if (btn) {
      btn.setAttribute(
        'aria-label',
        isPaused()
          ? 'Carrier check is paused. Open settings to turn it back on.'
          : 'Highway and Carrier411 badge settings'
      );
    }
    if (isPaused()) {
      cancelSched();
      cancelIdleDrain();
      idleQueue = [];
      if (expandQuiet) {
        clearTimeout(expandQuiet);
        expandQuiet = 0;
      }
      if (openRetry) {
        clearTimeout(openRetry);
        openRetry = 0;
      }
      if (expandRetry1) {
        clearTimeout(expandRetry1);
        expandRetry1 = 0;
      }
      unwrapGmailUi();
      injectSettingsBtn();
      try {
        obs.disconnect();
      } catch (eObs) {}
      armObserver();
      return;
    }
    injectSettingsBtn();
    kickScan();
    setTimeout(function () {
      if (!isPaused()) kickScan();
    }, 280);
  }
  var scanning = false;
  var scanRescan = 0;
  function expandedNeedsRescan() {
    var root = openThreadRoot();
    if (!root) return false;
    var msgs = hotMessages(root);
    var i;
    for (i = 0; i < msgs.length; i++) {
      var msg = msgs[i];
      if (msg.querySelector && msg.querySelector('.hwy-mc-wrap, .ss-intel-msg')) continue;
      var t = unquotedMessageText(messageBodyBox(msg));
      if (findMcMatchesJoined(t).length) return true;
    }
    return false;
  }
  function scanNow() {
    if (scanning) return;
    scanning = true;
    bumpCutEpoch();
    try {
      obs.disconnect();
      if (isPaused()) {
        unwrapGmailUi();
        injectSettingsBtn();
        return;
      }
      watchFullMessageFrames();
      var root = openThreadRoot();
      if (root && !threadAnchorGone(root)) {
        processRoot(root);
        applyUiMode();
        pruneIdleMc(root);
      } else {
        dropClosedThreadBars();
        clearIntel(document);
        pruneIdleMc(null);
        if (lookupMcNum) paintMcLookupBar();
      }
      injectSettingsBtn();
      maybeShowCallout();
      try {
        sweepStrayUi();
      } catch (eSweep2) {}
    } catch (e) {
    } finally {
      scanning = false;
      armObserver();
      if (eqHiState) paintEquipHi();
      if (!isPaused() && scanRescan < 2 && expandedNeedsRescan()) {
        scanRescan++;
        schedule();
      } else {
        scanRescan = 0;
      }
    }
  }

  var scheduled = false;
  var schedHandle = 0;
  var schedIdle = false;
  var openRetry = 0;
  function cancelSched() {
    if (!schedHandle) {
      scheduled = false;
      return;
    }
    if (schedIdle && typeof cancelIdleCallback === 'function') {
      try {
        cancelIdleCallback(schedHandle);
      } catch (e) {}
    } else {
      clearTimeout(schedHandle);
    }
    schedHandle = 0;
    schedIdle = false;
    scheduled = false;
  }
  var lastScrollAt = 0;
  var scrollFlush = 0;
  var scrollScanNeeded = false;
  var SCROLL_QUIET_MS = 640;
  function scrollBusy() {
    return Date.now() - lastScrollAt < SCROLL_QUIET_MS;
  }
  function noteScroll() {
    lastScrollAt = Date.now();
    viewStamp++;
    scrollScanNeeded = true;
    if (scrollFlush) return;
    scrollFlush = setTimeout(function flushScroll() {
      scrollFlush = 0;
      if (scrollBusy()) {
        scrollFlush = setTimeout(flushScroll, SCROLL_QUIET_MS - (Date.now() - lastScrollAt) + 20);
        return;
      }
      if (!scrollScanNeeded || isPaused() || document.hidden) return;
      scrollScanNeeded = false;
      schedule();
      scheduleIdleDrain();
      schedulePaintBar();
    }, SCROLL_QUIET_MS + 20);
  }
  function schedule() {
    if (isPaused()) {
      injectSettingsBtn();
      return;
    }
    if (scheduled) return;
    scheduled = true;
    var kick = function () {
      scheduled = false;
      schedHandle = 0;
      if (scrollBusy()) {
        scrollScanNeeded = true;
        return;
      }
      scanNow();
    };
    if (typeof requestIdleCallback === 'function') {
      schedIdle = true;
      schedHandle = requestIdleCallback(kick, { timeout: 900 });
    } else {
      schedIdle = false;
      schedHandle = setTimeout(kick, 420);
    }
  }
  function kickScan() {
    if (isPaused()) {
      injectSettingsBtn();
      return;
    }
    cancelSched();
    scanNow();
    scheduleOpenRetries();
  }
  function scheduleOpenRetries() {
    if (openRetry) return;
    var delays = [900, 2200];
    var i = 0;
    function step() {
      if (i >= delays.length) {
        openRetry = 0;
        return;
      }
      openRetry = setTimeout(function () {
        openRetry = 0;
        if (isPaused()) return;
        i += 1;
        if (!expandedNeedsRescan()) return;
        schedule();
        step();
      }, delays[i]);
    }
    step();
  }
  var expandRetry1 = 0;
  var expandQuiet = 0;
  function kickExpandScan() {
    if (isPaused()) return;
    if (expandQuiet) clearTimeout(expandQuiet);
    expandQuiet = setTimeout(function () {
      expandQuiet = 0;
      if (isPaused()) return;
      var root = openThreadRoot();
      if (!root) return;
      var exp = expandedMessages(root);
      var i;
      for (i = 0; i < exp.length; i++) {
        if (exp[i].removeAttribute) exp[i].removeAttribute('data-ss-scanned');
        enqueueIdleMsg(exp[i], true);
      }
    }, 350);
  }
  function clickLooksLikeCollapsedMsg(ev) {
    var n = ev && ev.target;
    if (!n) return false;
    var el = n.nodeType === 1 ? n : n.parentElement;
    if (!el || !el.closest) return false;
    if (el.closest('tr.zA, .ss-intel-msg, .hwy-mc-wrap, .ss-rate-wrap, #ss-hwy-c411-panel, #ss-hwy-c411-set-wrap, a[href]')) {
      return false;
    }
    return !!(el.closest('div.kv') || el.closest('.kQ'));
  }
  function clickLooksLikeExpandAll(ev) {
    var n = ev && ev.target;
    if (!n) return false;
    var el = n.nodeType === 1 ? n : n.parentElement;
    var hops = 0;
    while (el && hops < 6) {
      var lab = '';
      var role = '';
      if (el.getAttribute) {
        lab = String(el.getAttribute('aria-label') || el.getAttribute('data-tooltip') || '');
        role = String(el.getAttribute('role') || '');
      }
      if (/expand all|collapse all|show trimmed/i.test(lab)) return true;
      var tag = el.tagName || '';
      if (tag === 'BUTTON' || role === 'menuitem' || role === 'button') {
        var t = String(el.textContent || '').replace(/\s+/g, ' ').trim();
        if (t.length <= 36 && /expand all|collapse all|show trimmed/i.test(t)) return true;
      }
      el = el.parentElement;
      hops++;
    }
    return false;
  }

  var panelEl = null;
  var shadeEl = null;
  var lastToggle = 0;
  function isPanelOpen() {
    return !!(panelEl && panelEl.parentNode && panelEl.classList.contains('ss-open'));
  }
  function panelHost() {
    return document.documentElement || document.body;
  }
  function unmountEl(node) {
    if (!node) return;
    if (node.parentNode) node.parentNode.removeChild(node);
  }
  function commitOrgMcFromPanel() {
    if (!panelEl) return;
    var inp = panelEl.querySelector('.ss-org-mc');
    if (!inp) return;
    var typed = parseMcList(inp.value);
    if (typed.length) {
      // Typed list: first = your company MC, the rest = extra ignored MCs.
      var before = loadIgnoreList().join(',');
      saveOrgTyped(typed);
      setOrgMcNeeded(false);
      for (var t = 0; t < typed.length; t++) dropOrgMcWraps(typed[t]);
      if (before !== typed.join(',')) rescanAfterIgnoreChange();
    } else if (!String(inp.value || '').trim()) {
      setOrgMcNeeded(true);
    }
    syncMcBadge();
  }
  function closePanel() {
    commitOrgMcFromPanel();
    if (panelEl) panelEl.classList.remove('ss-open');
    if (shadeEl) shadeEl.classList.remove('ss-open');
    var p = panelEl;
    var s = shadeEl;
    panelEl = null;
    shadeEl = null;
    setTimeout(function () {
      unmountEl(p);
      unmountEl(s);
    }, 180);
  }
  function togglePanel() {
    var now = Date.now();
    if (now - lastToggle < 350) return;
    lastToggle = now;
    if (isPanelOpen()) closePanel();
    else openPanel();
  }
  function setCheckLook(box, on) {
    box.setAttribute('aria-checked', on ? 'true' : 'false');
    box.textContent = on ? '✓' : '';
    box.style.background = on ? '#1a73e8' : '#fff';
    box.style.borderColor = on ? '#1a73e8' : '#5f6368';
  }
  function srcSwitch(which) {
    var w = el('span', 'ss-src-sw');
    w.setAttribute('data-ss-src', which);
    w.setAttribute('role', 'switch');
    w.appendChild(el('span', 'ss-src-lab', ''));
    var track = el('span', 'ss-src-track');
    track.appendChild(el('span', 'ss-src-knob'));
    w.appendChild(track);
    w.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      var s = loadSettings();
      s.src = s.src || { hwy: true, c411: true };
      s.src[which] = !srcOn(which);
      saveSettings(s);
      paintSrcSections();
      syncMcBadge();
      paintLoginNotes();
      if (s.src[which]) probeSessions(true);
      kickScan();
      schedulePaintBar();
    });
    return w;
  }
  function paintSrcSections() {
    if (!panelEl) return;
    ['hwy', 'c411'].forEach(function (which) {
      var on = srcOn(which);
      var sw = panelEl.querySelector('.ss-src-sw[data-ss-src="' + which + '"]');
      if (sw) {
        sw.classList.toggle('ss-src-off', !on);
        sw.setAttribute('aria-checked', on ? 'true' : 'false');
        sw.querySelector('.ss-src-lab').textContent = on ? 'On' : 'Off';
        sw.title = on ? 'Turn off if you do not use this site' : 'Turn back on';
      }
      var list = panelEl.querySelector('#ss-set-' + which);
      if (!list) return;
      list.style.display = on ? '' : 'none';
      var sec = list.parentElement;
      var note = sec.querySelector('.ss-src-note');
      if (on) {
        if (note) note.parentNode.removeChild(note);
      } else if (!note) {
        var site = which === 'hwy' ? 'Highway' : 'Carrier411';
        sec.appendChild(el('p', 'ss-set-hint ss-src-note', site + ' is off. No ' + site + ' lookups, chips or sign-in notices.'));
      }
    });
  }
  function segSwitch(opts, cur, pick) {
    var g = el('span', 'cs-seg');
    opts.forEach(function (o) {
      var b = el('span', String(o[0]) === String(cur) ? 'cs-opt cs-on' : 'cs-opt', o[1]);
      b.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        pick(o[0]);
      });
      g.appendChild(b);
    });
    return g;
  }
  function renderPanelLists(query) {
    if (!panelEl) return;
    var q = String(query || '').toLowerCase();
    var s = loadSettings();
    s.thresh = mergeThresh(s.thresh);
    function makeNum(value, key, fallback, step) {
      var inp = document.createElement('input');
      inp.type = 'number';
      inp.className = 'ss-set-num';
      inp.min = '0';
      inp.step = step || 'any';
      inp.value = String(value);
      function stop(ev) {
        ev.stopPropagation();
      }
      inp.addEventListener('mousedown', stop);
      inp.addEventListener('click', stop);
      inp.addEventListener('keydown', stop);
      inp.addEventListener('input', function (ev) {
        ev.stopPropagation();
        if (inp.value === '' || isNaN(Number(inp.value))) return;
        s.thresh[key] = Number(inp.value);
        saveSettings(s);
      });
      inp.addEventListener('change', function (ev) {
        ev.stopPropagation();
        if (inp.value === '' || isNaN(Number(inp.value))) {
          inp.value = String(fallback);
          s.thresh[key] = fallback;
          saveSettings(s);
        }
      });
      inp.addEventListener('blur', function () {
        if (inp.value === '' || isNaN(Number(inp.value))) {
          inp.value = String(fallback);
          s.thresh[key] = fallback;
        } else {
          s.thresh[key] = Number(inp.value);
        }
        saveSettings(s);
      });
      return inp;
    }
    function labNum(text, inp) {
      var labEl = document.createElement('label');
      labEl.className = 'ss-set-nlab';
      labEl.appendChild(document.createTextNode(text + ' '));
      labEl.appendChild(inp);
      labEl.addEventListener('click', function (ev) {
        ev.stopPropagation();
      });
      return labEl;
    }
    function clearDropMarks(host) {
      if (!host || !host.querySelectorAll) return;
      host.querySelectorAll('.ss-set-drop-before, .ss-set-drop-after').forEach(function (n) {
        n.classList.remove('ss-set-drop-before', 'ss-set-drop-after');
      });
    }
    function fill(which, meta, host) {
      if (!host) return;
      while (host.firstChild) host.removeChild(host.firstChild);
      var list = (s && s[which]) || [];
      list.forEach(function (item) {
        var spec = meta[item.id] || { label: item.id, source: '' };
        var lab = spec.label || item.id;
        var row = el('div', 'ss-set-row');
        row.draggable = true;
        row.setAttribute('data-id', item.id);
        if (q && lab.toLowerCase().indexOf(q) < 0 && item.id.indexOf(q) < 0) {
          row.className += ' ss-hidden-row';
        }
        var grip = el('span', 'ss-set-grip', '⋮⋮');
        grip.title = 'Drag to reorder';
        var box = el('span', 'ss-set-check');
        box.setAttribute('role', 'checkbox');
        setCheckLook(box, !!item.on);
        var name = el('span', 'ss-set-lab', lab);
        row.title = spec.source || lab;
        function toggleRow(ev) {
          if (ev.target === grip) return;
          if (ev.target && ev.target.closest && ev.target.closest('.ss-set-extra, .ss-set-num, .ss-set-nlab')) return;
          ev.preventDefault();
          ev.stopPropagation();
          item.on = !item.on;
          setCheckLook(box, !!item.on);
          saveSettings(s);
        }
        row.addEventListener('click', toggleRow);
        row.appendChild(grip);
        row.appendChild(box);
        row.appendChild(name);
        if (which === 'c411' && item.id === 'fg') {
          row.className += ' ss-has-extra';
          var ageExtra = el('div', 'ss-set-extra');
          ageExtra.addEventListener('click', function (ev) {
            ev.stopPropagation();
          });
          ageExtra.addEventListener('mousedown', function (ev) {
            ev.stopPropagation();
          });
          ageExtra.appendChild(labNum('Red Active under', makeNum(s.thresh.authAgeYears, 'authAgeYears', 1, 'any')));
          ageExtra.appendChild(document.createTextNode('years'));
          row.appendChild(ageExtra);
        }
        if (which === 'hwy' && (item.id === 'units' || item.id === 'cargo' || item.id === 'safety')) {
          row.className += ' ss-has-extra';
          var extra = el('div', 'ss-set-extra');
          extra.addEventListener('click', function (ev) {
            ev.stopPropagation();
          });
          extra.addEventListener('mousedown', function (ev) {
            ev.stopPropagation();
          });
          var th = s.thresh;
          if (item.id === 'units') {
            extra.appendChild(labNum('If less than', makeNum(th.unitsMin, 'unitsMin', 10, '1')));
            extra.appendChild(document.createTextNode('units, badge is red'));
          } else if (item.id === 'cargo') {
            extra.appendChild(labNum('If less than', makeNum(th.cargoMinK, 'cargoMinK', 100, '1')));
            extra.appendChild(document.createTextNode('K, badge is red'));
          } else {
            extra.appendChild(labNum('Green ≤', makeNum(th.safetyGreen, 'safetyGreen', 0, 'any')));
            extra.appendChild(labNum('Yellow ≤', makeNum(th.safetyYellow, 'safetyYellow', 3, 'any')));
            extra.appendChild(labNum('Red >', makeNum(th.safetyRed, 'safetyRed', 3, 'any')));
          }
          row.appendChild(extra);
        }
        row.addEventListener('dragstart', function (ev) {
          ev.dataTransfer.setData('text/plain', item.id);
          ev.dataTransfer.effectAllowed = 'move';
          row.classList.add('ss-set-dragging');
        });
        row.addEventListener('dragend', function () {
          row.classList.remove('ss-set-dragging');
          clearDropMarks(host);
        });
        row.addEventListener('dragover', function (ev) {
          ev.preventDefault();
          ev.dataTransfer.dropEffect = 'move';
          clearDropMarks(host);
          var box = row.getBoundingClientRect();
          if (ev.clientY < box.top + box.height / 2) row.classList.add('ss-set-drop-before');
          else row.classList.add('ss-set-drop-after');
        });
        row.addEventListener('dragleave', function (ev) {
          if (row.contains(ev.relatedTarget)) return;
          row.classList.remove('ss-set-drop-before', 'ss-set-drop-after');
        });
        row.addEventListener('drop', function (ev) {
          ev.preventDefault();
          var fromId = ev.dataTransfer.getData('text/plain');
          var after = row.classList.contains('ss-set-drop-after');
          clearDropMarks(host);
          row.classList.remove('ss-set-dragging');
          if (!fromId || fromId === item.id) return;
          var arr = s[which];
          var from = -1;
          var to = -1;
          var k;
          for (k = 0; k < arr.length; k++) {
            if (arr[k].id === fromId) from = k;
            if (arr[k].id === item.id) to = k;
          }
          if (from < 0 || to < 0) return;
          if (after) to += 1;
          var moved = arr.splice(from, 1)[0];
          if (from < to) to -= 1;
          arr.splice(to, 0, moved);
          saveSettings(s);
          renderPanelLists(q);
        });
        host.appendChild(row);
      });
    }
    fill('hwy', HWY_FIELD_META, panelEl._hwyList || panelEl.querySelector('#ss-set-hwy'));
    fill('c411', C411_FIELD_META, panelEl._c411List || panelEl.querySelector('#ss-set-c411'));
    paintSrcSections();
    var quickSec = panelEl.querySelector('#ss-set-quick');
    if (quickSec) {
      while (quickSec.firstChild) quickSec.removeChild(quickSec.firstChild);
      quickSec.classList.toggle('ss-set-sec-off', !!s.paused);
      var run = el('button', s.paused ? 'cs-run cs-paused' : 'cs-run');
      run.type = 'button';
      run.title = 'Pause turns off scanning and removes carrier info from Gmail until you turn it back on. No page refresh needed.';
      var ico = svgEl('svg', { viewBox: '0 0 12 12', width: '11', height: '11', 'aria-hidden': 'true' });
      if (s.paused) {
        ico.appendChild(svgEl('path', { d: 'M3 1.6v8.8c0 .6.7 1 1.2.7l7-4.4c.5-.3.5-1.1 0-1.4l-7-4.4C3.7.6 3 1 3 1.6z', fill: 'currentColor' }));
      } else {
        ico.appendChild(svgEl('rect', { x: '2', y: '1.5', width: '3', height: '9', rx: '0.8', fill: 'currentColor' }));
        ico.appendChild(svgEl('rect', { x: '7', y: '1.5', width: '3', height: '9', rx: '0.8', fill: 'currentColor' }));
      }
      run.appendChild(ico);
      run.appendChild(el('span', '', s.paused ? 'Resume' : 'Pause'));
      run.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        setRunPaused(!isPaused());
      });
      var r1 = el('div', 'cs-r');
      r1.appendChild(run);
      r1.appendChild(
        segSwitch(
          [['summary', 'Summary bar'], ['email', 'Per email']],
          s.display === 'summary' ? 'summary' : 'email',
          setDisplayMode
        )
      );
      quickSec.appendChild(r1);
      quickSec.appendChild(
        el('div', 'cs-note', 'Per email: splits results by email when a thread has MCs from different senders.')
      );
      var r2 = el('div', 'cs-r cs-r2');
      r2.appendChild(el('span', 'cs-lbl', 'Bar size'));
      r2.appendChild(segSwitch([[1, 'S'], [2, 'M'], [3, 'L']], barSizeValue(), setBarSize));
      quickSec.appendChild(r2);
      var shareRow = el('div', 'cs-r cs-r2');
      shareRow.setAttribute('data-ss-q', 'copy image share');
      shareRow.appendChild(el('span', 'cs-lbl', 'Copy image'));
      shareRow.appendChild(
        segSwitch(
          [[0, 'Off'], [1, 'On']],
          s.shareIcon === true ? 1 : 0,
          function (v) {
            var next = loadSettings();
            next.shareIcon = Number(v) === 1;
            saveSettings(next);
            try {
              renderPanelLists();
            } catch (eSh) {}
          }
        )
      );
      quickSec.appendChild(shareRow);
      var lu = el('div', 'ss-lu-row');
      var luIn = document.createElement('input');
      luIn.type = 'text';
      luIn.placeholder = 'Input MC number';
      luIn.setAttribute('aria-label', 'Input MC number');
      var luGo = el('button', '', 'Look up');
      luGo.type = 'button';
      function runLu(ev) {
        ev.preventDefault();
        ev.stopPropagation();
        openMcLookup(luIn.value);
      }
      luGo.addEventListener('click', runLu);
      luIn.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') runLu(ev);
      });
      lu.appendChild(luIn);
      lu.appendChild(luGo);
      quickSec.appendChild(lu);
      var luErr = el('div', 'ss-lu-err');
      quickSec.appendChild(luErr);
      if (lookupMcNum) paintMcLookupBar();
      if (q) {
        Array.prototype.forEach.call(quickSec.children, function (node) {
          var hay = String(node.getAttribute('data-ss-q') || node.textContent || '').toLowerCase();
          if (hay.indexOf(q) < 0) node.style.display = 'none';
        });
      }
    }
    var uiHost = panelEl._uiList || panelEl.querySelector('#ss-set-ui');
    if (uiHost) {
      while (uiHost.firstChild) uiHost.removeChild(uiHost.firstChild);
      var depthRow = el('div', 'ss-set-depth');
      depthRow.appendChild(document.createTextNode('Newest messages'));
      var depthNum = el('span', '', String(clampMsgDepth(s.msgDepth)));
      depthRow.appendChild(depthNum);
      uiHost.appendChild(depthRow);
      var range = document.createElement('input');
      range.type = 'range';
      range.className = 'ss-set-range';
      range.min = '10';
      range.max = '90';
      range.step = '1';
      range.value = String(clampMsgDepth(s.msgDepth));
      range.setAttribute('aria-label', 'How many of the newest messages to check');
      function stopDepth(ev) {
        ev.stopPropagation();
      }
      range.addEventListener('mousedown', stopDepth);
      range.addEventListener('click', stopDepth);
      range.addEventListener('keydown', stopDepth);
      var depthTimer = 0;
      range.addEventListener('input', function (ev) {
        ev.stopPropagation();
        var n = clampMsgDepth(range.value);
        range.value = String(n);
        depthNum.textContent = String(n);
        s.msgDepth = n;
        saveSettings(s);
        if (depthTimer) clearTimeout(depthTimer);
        depthTimer = setTimeout(function () {
          try {
            kickScan();
          } catch (eDepth) {}
        }, 300);
      });
      uiHost.appendChild(range);
      uiHost.appendChild(
        el(
          'p',
          'ss-set-hint',
          'Checks this many of the newest messages. 10 to 90. A message you open further up the thread is still checked.'
        )
      );
    }
  }
  function openPanel() {
    if (isPanelOpen()) return;
    if (panelEl) {
      unmountEl(panelEl);
      panelEl = null;
    }
    if (shadeEl) {
      unmountEl(shadeEl);
      shadeEl = null;
    }
    shadeEl = el('div', '');
    shadeEl.id = 'ss-hwy-c411-shade';
    shadeEl.addEventListener('mousedown', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      closePanel();
    });
    panelEl = el('div', '');
    panelEl.id = 'ss-hwy-c411-panel';
    panelEl.setAttribute('role', 'dialog');
    panelEl.setAttribute('aria-label', 'Highway and Carrier411 badge settings');

    var head = el('div', 'ss-set-head');
    head.appendChild(el('div', 'ss-set-title', 'Carrier check'));
    head.appendChild(el('div', 'ss-set-ver', SCRIPT_VERSION));
    var notesPill = el('button', 'ss-notes-pill', 'Release notes');
    notesPill.type = 'button';
    notesPill.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      closePanel();
      showSsCallout('notes', true);
    });
    head.appendChild(notesPill);
    var closer = el('button', 'ss-set-close', '×');
    closer.type = 'button';
    closer.title = 'Close';
    closer.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      closePanel();
    });
    head.appendChild(closer);
    panelEl.appendChild(head);

    var search = document.createElement('input');
    search.type = 'text';
    search.className = 'ss-set-search';
    search.placeholder = 'Search fields';
    search.addEventListener('input', function () {
      renderPanelLists(search.value);
    });
    panelEl.appendChild(search);

    var body = el('div', 'ss-set-body');
    var quickSec = el('div', 'ss-set-sec');
    quickSec.id = 'ss-set-quick';
    body.appendChild(quickSec);
    var uiSec = el('div', 'ss-set-sec');
    uiSec.appendChild(el('h3', '', 'Emails to check'));
    var uiList = el('div', '');
    uiList.id = 'ss-set-ui';
    uiSec.appendChild(uiList);
    body.appendChild(uiSec);

    var hwySec = el('div', 'ss-set-sec');
    var hwyH = el('h3', '');
    hwyH.appendChild(logoImg(HWY_LOGO, ''));
    hwyH.appendChild(document.createTextNode('Highway'));
    hwyH.appendChild(srcSwitch('hwy'));
    hwySec.appendChild(hwyH);
    var hwyList = el('div', '');
    hwyList.id = 'ss-set-hwy';
    hwySec.appendChild(hwyList);
    body.appendChild(hwySec);

    var cSec = el('div', 'ss-set-sec');
    var cH = el('h3', '');
    cH.appendChild(logoImg(C411_LOGO, ''));
    cH.appendChild(document.createTextNode('Carrier411'));
    cH.appendChild(srcSwitch('c411'));
    cSec.appendChild(cH);
    var cList = el('div', '');
    cList.id = 'ss-set-c411';
    cSec.appendChild(cList);
    body.appendChild(cSec);

    var orgNeed = orgMcNeeded();
    var orgLast = loadOrgMc();
    var orgBox = el('div', orgNeed ? 'ss-org-box ss-org-box-need' : 'ss-org-box');
    orgBox.appendChild(
      el(
        'p',
        '',
        orgNeed
          ? 'Enter your company MC. This is important. Digits only  -  no "MC". You can add more MCs to ignore after it, separated by commas.'
          : 'Ignored MCs. The first is your company\'s MC. We never show Highway/Carrier411 results for these numbers, in any email: your own sent mail, teammates, signatures and quoted replies. Separate several MCs with commas.'
      )
    );
    var orgRow = el('div', 'ss-org-row');
    orgRow.appendChild(el('b', '', 'MC:'));
    var orgInp = document.createElement('input');
    orgInp.type = 'text';
    orgInp.inputMode = 'numeric';
    orgInp.className = 'ss-org-mc';
    orgInp.maxLength = 120;
    orgInp.style.width = '220px';
    orgInp.value = orgNeed ? '' : loadOrgTyped().join(', ');
    if (orgNeed && orgLast) orgInp.placeholder = orgLast;
    orgInp.setAttribute('aria-label', 'Your company MC number');
    orgRow.appendChild(orgInp);
    orgBox.appendChild(orgRow);
    var orgMsg = el('div', '');
    orgBox.appendChild(orgMsg);
    orgInp.addEventListener('keydown', function (ev) {
      ev.stopPropagation();
    });
    orgInp.addEventListener('input', function (ev) {
      ev.stopPropagation();
      var raw = orgInp.value.replace(/\s+/g, '');
      if (raw && /[^\d,;]/.test(raw)) {
        orgMsg.className = 'ss-org-err';
        orgMsg.textContent = 'Numbers and commas only.';
        return;
      }
      orgMsg.className = '';
      orgMsg.textContent = '';
    });
    var ignList = el('div', 'ss-ign-list');
    ignList.id = 'ss-ign-list';
    orgBox.appendChild(ignList);
    renderIgnoreList(ignList);
    orgBox.appendChild(
      el(
        'p',
        'ss-set-hint ss-signout-note',
        'Seeing "Retry" or "Sign in to Carrier411" on the bars? That means this browser is signed out of Highway or Carrier411 (or the site showed its security check). Sign in on that site and the results come back by themselves.'
      )
    );
    if (orgNeed) body.insertBefore(orgBox, uiSec);
    else body.appendChild(orgBox);
    panelEl.appendChild(body);
    panelEl._hwyList = hwyList;
    panelEl._c411List = cList;
    panelEl._uiList = uiList;

    var host = panelHost();
    host.appendChild(shadeEl);
    host.appendChild(panelEl);
    shadeEl.classList.add('ss-open');
    panelEl.classList.add('ss-open');
    paintLoginNotes();
    renderPanelLists('');
  }

  function findSettingsSlot() {
    var seed =
      document.querySelector('[aria-label="Settings"]') ||
      document.querySelector('[data-tooltip="Settings"]') ||
      document.querySelector('header svg.Xy') ||
      document.querySelector('svg.Xy');
    if (!seed) return null;
    var n = seed;
    if (n.closest) {
      n =
        n.closest('[aria-label="Settings"]') ||
        n.closest('div[role="button"], a[role="button"], button, a') ||
        n;
    }
    var node = n;
    while (node && node.parentElement && node.parentElement !== document.body) {
      var parent = node.parentElement;
      if (parent.id === 'ss-hwy-c411-set-wrap') {
        node = parent;
        continue;
      }
      var count = 0;
      var i;
      for (i = 0; i < parent.children.length; i++) {
        var c = parent.children[i];
        if (c.id === 'ss-hwy-c411-set-wrap') continue;
        if (c.offsetWidth >= 20 && c.offsetHeight >= 20) count++;
      }
      if (count >= 2) return { parent: parent, before: node };
      node = parent;
    }
    if (!n.parentNode) return null;
    return { parent: n.parentNode, before: n };
  }
  function bindSettingsClicks() {
    if (window.__ssSetBtnBound) return;
    window.__ssSetBtnBound = true;
    function fromBtn(ev) {
      var n = ev.target;
      if (!n) return false;
      if (n.id === 'ss-hwy-c411-set-btn' || n.id === 'ss-hwy-c411-set-wrap') return true;
      if (n.closest && n.closest('#ss-hwy-c411-set-btn, #ss-hwy-c411-set-wrap')) return true;
      return false;
    }
    function intercept(ev) {
      if (!fromBtn(ev)) return;
      ev.preventDefault();
      ev.stopPropagation();
      if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      if (ev.type === 'click') return;
      if (ev.button && ev.button !== 0) return;
      togglePanel();
    }
    document.addEventListener('pointerdown', intercept, true);
    document.addEventListener('mousedown', intercept, true);
    document.addEventListener('click', intercept, true);
    document.addEventListener(
      'click',
      function (ev) {
        if (!isPanelOpen()) return;
        if (Date.now() - lastToggle < 400) return;
        var n = ev.target;
        if (n && n.closest && n.closest('#ss-hwy-c411-panel, #ss-hwy-c411-set-btn, #ss-ss-callout')) return;
        closePanel();
      },
      true
    );
  }
  function stopCalloutFollow(n) {
    if (!n) return;
    if (n._ssFollow) {
      clearInterval(n._ssFollow);
      n._ssFollow = 0;
    }
    if (n._ssRO && n._ssRO.disconnect) {
      try {
        n._ssRO.disconnect();
      } catch (e) {}
      n._ssRO = null;
    }
    if (n._ssMO && n._ssMO.disconnect) {
      try {
        n._ssMO.disconnect();
      } catch (e2) {}
      n._ssMO = null;
    }
  }
  function hideSsCallout() {
    var n = document.getElementById('ss-ss-callout');
    if (!n) return;
    stopCalloutFollow(n);
    if (n.parentNode) n.parentNode.removeChild(n);
  }
  function placeSsCallout(card) {
    var gear = document.getElementById('ss-hwy-c411-set-btn');
    if (!gear || !card) return;
    var r = gear.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var gx = r.left + r.width / 2;
    var w = card.offsetWidth || 340;
    var h = card.offsetHeight || 160;
    var margin = 8;
    var inset = 20;
    var vw = document.documentElement.clientWidth || window.innerWidth;
    var vh = document.documentElement.clientHeight || window.innerHeight;
    var viewLeft = gx - inset;
    if (viewLeft < margin) viewLeft = margin;
    if (viewLeft + w > vw - margin) {
      var clamped = vw - w - margin;
      if (gx > clamped + 14 && gx < clamped + w - 14) viewLeft = clamped;
    }
    var viewTop = r.bottom + 8;
    var below = true;
    if (viewTop + h > vh - margin && r.top - 8 - h >= margin) {
      viewTop = r.top - 8 - h;
      below = false;
    }
    card.style.left = Math.round(viewLeft) + 'px';
    card.style.top = Math.round(viewTop) + 'px';
    var cardR = card.getBoundingClientRect();
    var shiftX = viewLeft - cardR.left;
    var shiftY = viewTop - cardR.top;
    if (shiftX || shiftY) {
      card.style.left = Math.round(viewLeft + shiftX) + 'px';
      card.style.top = Math.round(viewTop + shiftY) + 'px';
      cardR = card.getBoundingClientRect();
    }
    var caret = card.querySelector('.ss-co-caret');
    if (!caret) return;
    var half = CARET_PX;
    var cx = Math.round(gx - cardR.left - half);
    if (cx < 10 || cx > w - 28) {
      var need = gx - (cardR.left + Math.max(10, Math.min(w - 28, cx)) + half);
      card.style.left = Math.round(parseFloat(card.style.left || '0') + need) + 'px';
      cardR = card.getBoundingClientRect();
      cx = Math.round(gx - cardR.left - half);
    }
    if (cx < 10) cx = 10;
    if (cx > w - 28) cx = w - 28;
    caret.style.left = cx + 'px';
    if (below) {
      caret.style.top = '-' + (half * 2) + 'px';
      caret.style.borderBottomColor = CALLOUT_BG;
      caret.style.borderTopColor = 'transparent';
    } else {
      caret.style.top = '100%';
      caret.style.borderTopColor = CALLOUT_BG;
      caret.style.borderBottomColor = 'transparent';
    }
  }
  function armCalloutFollow(card) {
    var queued = false;
    function tick() {
      queued = false;
      if (!card || !card.parentNode) {
        stopCalloutFollow(card);
        return;
      }
      placeSsCallout(card);
    }
    function ask() {
      if (queued) return;
      queued = true;
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(tick);
      else setTimeout(tick, 16);
    }
    stopCalloutFollow(card);
    var wrap = document.getElementById('ss-hwy-c411-set-wrap');
    var host = wrap && wrap.parentElement;
    var banner = document.querySelector('[role="banner"]');
    if (typeof MutationObserver === 'function') {
      card._ssMO = new MutationObserver(ask);
      if (banner) card._ssMO.observe(banner, { childList: true, subtree: true });
      else if (host) card._ssMO.observe(host, { childList: true, subtree: true });
    }
    if (typeof ResizeObserver === 'function' && wrap) {
      card._ssRO = new ResizeObserver(ask);
      card._ssRO.observe(wrap);
    }
    setTimeout(ask, 280);
    setTimeout(ask, 700);
  }
  function showSsCallout(kind, forceNotes) {
    hideSsCallout();
    var gear = document.getElementById('ss-hwy-c411-set-btn');
    if (!gear) return;
    var card = el('div', '');
    card.id = 'ss-ss-callout';
    var caret = el('div', 'ss-co-caret');
    card.appendChild(caret);
    var x = el('button', 'ss-co-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'Dismiss');
    function dismissNotes() {
      ackNotesVersion();
      hideSsCallout();
    }
    if (kind === 'setup') {
      x.addEventListener('click', function (ev) {
        ev.preventDefault();
        window.__ssSetupSnooze = true;
        try {
          GM_setValue(ORG_MC_SNOOZE_KEY, Date.now());
        } catch (eSnooze) {}
        setOrgMcNeeded(true);
        syncMcBadge();
        hideSsCallout();
      });
      card.appendChild(x);
      card.appendChild(el('h4', '', 'Your company MC'));
      card.appendChild(
        el(
          'div',
          'ss-co-body',
          'Enter your broker MC (digits only). We will never show Highway or Carrier411 results for this number, so your own company is not treated as a carrier you are vetting.'
        )
      );
      var row = el('div', 'ss-co-field');
      row.appendChild(el('b', '', 'MC:'));
      var inp = document.createElement('input');
      inp.type = 'text';
      inp.inputMode = 'numeric';
      inp.maxLength = 8;
      inp.setAttribute('aria-label', 'Your company MC number');
      row.appendChild(inp);
      card.appendChild(row);
      var err = el('div', 'ss-co-err');
      card.appendChild(err);
      var go = el('button', 'ss-co-go', 'Save');
      go.type = 'button';
      function saveSetup() {
        var raw = String(inp.value || '').replace(/\s+/g, '');
        if (!raw) {
          err.textContent = 'Enter your MC number.';
          return;
        }
        if (/[^\d]/.test(raw)) {
          err.textContent = 'Numbers only.';
          return;
        }
        var n = normMc(raw);
        if (!n) {
          err.textContent = 'Numbers only.';
          return;
        }
        saveOrgMc(n);
        syncMcBadge();
        ackNotesVersion();
        hideSsCallout();
      }
      go.addEventListener('click', function (ev) {
        ev.preventDefault();
        saveSetup();
      });
      inp.addEventListener('keydown', function (ev) {
        ev.stopPropagation();
        if (ev.key === 'Enter') {
          ev.preventDefault();
          saveSetup();
        }
      });
      card.appendChild(go);
    } else {
      x.addEventListener('click', function (ev) {
        ev.preventDefault();
        dismissNotes();
      });
      card.appendChild(x);
      card.appendChild(el('h4', '', SCRIPT_TITLE));
      card.appendChild(el('div', 'ss-co-ver', 'Version ' + SCRIPT_VERSION));
      card.appendChild(el('div', 'ss-co-body', RELEASE_NOTES));
    }
    (document.body || document.documentElement).appendChild(card);
    placeSsCallout(card);
    armCalloutFollow(card);
    if (kind === 'setup') {
      var fi = card.querySelector('input');
      if (fi) setTimeout(function () { fi.focus(); }, 50);
    }
  }
  function ackNotesVersion() {
    window.__ssNotesAck = SCRIPT_VERSION;
    try {
      GM_setValue(NOTES_VER_KEY, SCRIPT_VERSION);
    } catch (e) {}
  }
  function notesVersionAcked() {
    if (window.__ssNotesAck === SCRIPT_VERSION) return true;
    var seen = '';
    try {
      seen = String(GM_getValue(NOTES_VER_KEY, '') || '');
    } catch (e) {}
    if (seen === SCRIPT_VERSION) {
      window.__ssNotesAck = SCRIPT_VERSION;
      return true;
    }
    return false;
  }
  var ORG_MC_SNOOZE_KEY = 'ss_org_mc_snooze';
  var ORG_MC_SNOOZE_MS = 12 * 60 * 60 * 1000;
  function setupSnoozed() {
    if (window.__ssSetupSnooze) return true;
    var t = 0;
    try {
      t = Number(GM_getValue(ORG_MC_SNOOZE_KEY, 0)) || 0;
    } catch (e) {}
    return !!(t && Date.now() >= t && Date.now() - t < ORG_MC_SNOOZE_MS);
  }
  var notesShowTimer = 0;
  function maybeShowCallout() {
    if (isPaused()) return;
    if (document.getElementById('ss-ss-callout')) {
      pinOpenCallout();
      return;
    }
    if (!document.getElementById('ss-hwy-c411-set-btn')) return;
    if (!loadOrgMc()) {
      if (setupSnoozed()) {
        setOrgMcNeeded(true);
        syncMcBadge();
        return;
      }
      setOrgMcNeeded(true);
      syncMcBadge();
      showSsCallout('setup');
      return;
    }
    if (notesVersionAcked()) return;
    if (notesShowTimer) return;
    notesShowTimer = setTimeout(function () {
      notesShowTimer = 0;
      if (isPaused() || notesVersionAcked()) return;
      if (!document.getElementById('ss-hwy-c411-set-btn')) return;
      if (document.getElementById('ss-ss-callout')) {
        pinOpenCallout();
        return;
      }
      showSsCallout('notes');
    }, 600);
  }
  function pinOpenCallout() {
    var co = document.getElementById('ss-ss-callout');
    if (co) placeSsCallout(co);
  }
  var settingsBtnRetry = 0;
  var settingsBtnTries = 0;
  function scheduleSettingsBtnRetry() {
    if (settingsBtnRetry || settingsBtnTries >= 24) return;
    if (document.getElementById('ss-hwy-c411-set-btn')) return;
    settingsBtnRetry = setTimeout(function () {
      settingsBtnRetry = 0;
      settingsBtnTries += 1;
      try {
        injectSettingsBtn();
      } catch (eSet) {}
      if (!document.getElementById('ss-hwy-c411-set-btn')) {
        scheduleSettingsBtnRetry();
      }
    }, 350);
  }
  function injectSettingsBtn() {
    bindSettingsClicks();
    var existing = document.getElementById('ss-hwy-c411-set-wrap');
    if (existing && existing.isConnected && existing.querySelector('img.ss-set-icon')) {
      var existImg = existing.querySelector('img.ss-set-icon');
      if (existImg && existImg.src !== SET_LOGO) existImg.src = SET_LOGO;
      try {
        ensureLookupBtn();
      } catch (eLu0) {}
      syncMcBadge();
      pinOpenCallout();
      return true;
    }
    var slot = findSettingsSlot();
    if (!slot || !slot.parent || !slot.before) {
      scheduleSettingsBtnRetry();
      return false;
    }
    var wrap = document.getElementById('ss-hwy-c411-set-wrap');
    if (
      wrap &&
      wrap.isConnected &&
      wrap.parentNode === slot.parent &&
      wrap.nextElementSibling === slot.before &&
      !wrap.contains(slot.before) &&
      wrap.querySelector('img.ss-set-icon')
    ) {
      syncMcBadge();
      return true;
    }
    if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
    wrap = document.createElement('div');
    wrap.id = 'ss-hwy-c411-set-wrap';
    var btn = document.createElement('div');
    btn.id = 'ss-hwy-c411-set-btn';
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-label', 'Highway and Carrier411 badge settings');
    btn.tabIndex = 0;
    btn.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      ev.preventDefault();
      try {
        togglePanel();
      } catch (e) {}
    });
    // The hover tip says what the red number is for, e.g. "Sign in to Highway.com · Sign in to Carrier411".
    bindHoverTip(btn, function () {
      if (isPaused()) return 'Paused  -  open settings to resume';
      var why = noticeReasons();
      return why.length ? why.join(' \u00b7 ') : 'Carrier check settings';
    });
    var logo = document.createElement('img');
    logo.className = 'ss-set-icon';
    logo.src = SET_LOGO;
    logo.alt = '';
    logo.width = 50;
    logo.height = 50;
    logo.draggable = false;
    btn.appendChild(logo);
    wrap.appendChild(btn);
    slot.parent.insertBefore(wrap, slot.before);
    try {
      ensureLookupBtn();
    } catch (eLu) {}
    syncMcBadge();
    pinOpenCallout();
    return !wrap.contains(slot.before);
  }

  function startHwyCopy() {
    if (!/^\/broker\//.test(location.pathname)) return;
    GM_addStyle(
      '.ss-hwy-mc{color:#93c5fd!important;text-decoration:underline;cursor:pointer;font-weight:700;}'
    );
    var bound = null;
    var clip = { name: '', mcs: [], dot: '' };
    function oneLine(s) {
      return String(s || '').replace(/\s+/g, ' ').trim();
    }
    function apply() {
      if (!/^\/broker\/carriers\/\d+/.test(location.pathname)) return;
      var h1 = document.querySelector('h1.carrier-name');
      if (!h1) return;
      var name = oneLine(h1.innerText);
      var row = null;
      var spans = document.querySelectorAll('span');
      var i;
      for (i = 0; i < spans.length; i++) {
        var t = oneLine(spans[i].textContent);
        if (/^MC\s+\d+$/i.test(t) && spans[i].parentElement && /gap-x-2/.test(spans[i].parentElement.className || '')) {
          row = spans[i].parentElement;
          break;
        }
      }
      if (!name || !row) return;
      var mcEl = null;
      var mcLines = [];
      var dotTxt = '';
      for (i = 0; i < row.children.length; i++) {
        var label = oneLine(row.children[i].textContent);
        if (/^MC\b/i.test(label)) {
          // A carrier can have more than one MC; copy each on its own line.
          (label.match(/\d+/g) || []).forEach(function (d) {
            if (mcLines.indexOf('MC ' + d) < 0) mcLines.push('MC ' + d);
          });
          if (!mcEl) mcEl = row.children[i];
        } else if (/^DOT\s+\d+$/i.test(label)) {
          dotTxt = label;
        }
      }
      if (!mcEl || !mcLines.length) return;
      var leftover = row.parentElement && row.parentElement.querySelector('.ss-hwy-copy');
      if (leftover) leftover.parentNode.removeChild(leftover);
      clip.name = name;
      clip.mcs = mcLines;
      clip.dot = dotTxt;
      mcEl.classList.add('ss-hwy-mc');
      mcEl.removeAttribute('title');
      if (bound === mcEl) return;
      bound = mcEl;
      bindHoverTip(mcEl, 'Copy carrier info to clipboard');
      mcEl.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        clipText([clip.name].concat(clip.mcs, clip.dot ? [clip.dot] : []).join('\n'));
        flashCopied(mcEl, 'Copy carrier info to clipboard');
      });
    }
    var wait = null;
    function scheduleHwy() {
      if (wait || document.hidden) return;
      wait = setTimeout(function () {
        wait = null;
        apply();
      }, 200);
    }
    if (document.body) {
      new MutationObserver(scheduleHwy).observe(document.body, { childList: true, subtree: true });
    }
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) scheduleHwy();
    });
    apply();
  }

  // The settings menu On / Paused choice. The minimize button on the carrier bar calls this too.
  function setRunPaused(paused) {
    var wasPaused = isPaused();
    var s = loadSettings();
    s.paused = !!paused;
    saveSettings(s);
    if (wasPaused && !s.paused) {
      try {
        applyPausedState();
      } catch (e) {}
    }
    refreshPanel();
  }
  function refreshPanel() {
    if (!panelEl) return;
    var q = (panelEl.querySelector('.ss-set-search') && panelEl.querySelector('.ss-set-search').value) || '';
    renderPanelLists(q);
  }

  function isOurUiNode(n) {
    if (!n || n.nodeType !== 1) return false;
    var id = n.id || '';
    if (
      id === 'ss-intel-bar' ||
      id === 'ss-hwy-c411-set-wrap' ||
      id === 'ss-hwy-c411-set-btn' ||
      id === 'ss-hwy-c411-panel' ||
      id === 'ss-ss-callout' ||
      id === 'ss-mc-lookup-pop' ||
      id === 'ss-mc-lookup-btn'
    ) {
      return true;
    }
    var cls = n.className ? String(n.className) : '';
    return /(hwy-mc-wrap|ss-rate-wrap|ss-intel-msg|ss-intel-host|ss-intel-tr|ss-intel-card|ss-fast-tip|ss-eq-hi|ss-lu-)/.test(
      cls
    );
  }
  function nodeMightHaveMc(n) {
    if (!n) return false;
    if (n.nodeType === 3) {
      var t = n.nodeValue || '';
      return /MC/i.test(t) || /\$\s*\d/.test(t) || /\d(?:\.\d{1,2})?\s*[kK]\b/.test(t);
    }
    if (n.nodeType !== 1) return false;
    if (isOurUiNode(n)) return false;
    if (n.closest && n.closest('tr.zA')) return false;
    if (n.nodeType === 1 && isOffTargetSurface(n)) return false;
    if (n.nodeType === 1 && (n.id === 'ss-dat-rates' || n.id === 'ss-dat-rates-btn' || (n.closest && n.closest('#ss-dat-rates, #ss-dat-rates-btn')))) return false;
    if (n.matches && n.matches('.h7, .adn, .gs, div.kv, div.a3s, h2.hP, [data-legacy-message-id]')) return true;
    if (n.querySelector && n.querySelector('.h7, .adn, .gs, div.kv, div.a3s, h2.hP, [data-legacy-message-id]')) return true;
    var s = textCap(n, 500);
    return /MC/i.test(s) || /\$\s*\d/.test(s) || /\d(?:\.\d{1,2})?\s*[kK]\b/.test(s);
  }
  function removedNeedsScan(n) {
    if (!n || n.nodeType !== 1) return false;
    if (isOurUiNode(n)) return false;
    var cls = n.className ? String(n.className) : '';
    if (/(\bh7\b|\ba3s\b|\bhP\b)/.test(cls)) return true;
    if (n.childElementCount > 15) return true;
    return false;
  }
  function classExpandChanged(oldCls, nowCls) {
    var old = String(oldCls || '');
    var now = String(nowCls || '');
    if (/\bkv\b/.test(old) !== /\bkv\b/.test(now)) return true;
    if (/\bkQ\b/.test(old) !== /\bkQ\b/.test(now)) return true;
    if (/\bh7\b/.test(old) !== /\bh7\b/.test(now)) return true;
    return false;
  }
  var obs = new MutationObserver(function (muts) {
    if (isPaused()) {
      injectSettingsBtn();
      return;
    }
    var i;
    var j;
    for (i = 0; i < muts.length; i++) {
      var m = muts[i];
      var tgt = m.target;
      if (tgt && tgt.nodeType === 3) tgt = tgt.parentElement;
      if (tgt && tgt.isContentEditable) continue;
      if (tgt && tgt.closest && tgt.closest('.hwy-mc-wrap, .ss-rate-wrap, .ss-intel-msg, .ss-intel-host, tr.ss-intel-tr, #ss-intel-bar, #ss-hwy-c411-panel, #ss-hwy-c411-set-wrap, #ss-ss-callout, #ss-mc-lookup-pop, #ss-mc-lookup-btn, .ss-fast-tip, mark.ss-eq-hi, #ss-dat-rates, #ss-dat-rates-btn, a[data-ss-load]')) {
        continue;
      }
      if (mutationMayCloseThread(m)) {
        var closeRoot = sumGeo && sumGeo.root;
        if (closeRoot && threadRootHidden(closeRoot)) {
          dropClosedThreadBars();
          return;
        }
        if (m.type !== 'attributes' && dropBarIfThreadClosed()) return;
      }
      if (m.addedNodes) {
        for (j = 0; j < m.addedNodes.length; j++) {
          var addedFrame = m.addedNodes[j];
          if (addedFrame && addedFrame.nodeType === 1 && (addedFrame.tagName === 'IFRAME' || (addedFrame.querySelector && addedFrame.querySelector('iframe')))) {
            watchFullMessageFrames();
            kickScan();
            return;
          }
        }
      }
      if (tgt && isOffTargetSurface(tgt)) continue;
      if (scrollBusy()) {
        scrollScanNeeded = true;
        return;
      }
      if (m.type === 'attributes') {
        if (m.attributeName === 'class' && classExpandChanged(m.oldValue, tgt && tgt.className)) {
          kickExpandScan();
          return;
        }
        if (m.attributeName === 'aria-expanded' && String(m.oldValue || '') !== String((tgt && tgt.getAttribute && tgt.getAttribute('aria-expanded')) || '')) {
          kickExpandScan();
          return;
        }
        if (m.attributeName === 'aria-hidden') {
          if (
            tgt &&
            tgt.closest &&
            tgt.closest('.adn, .gs, .h7, div.kv, [data-legacy-message-id], div.a3s')
          ) {
            schedule();
            return;
          }
          continue;
        }
        continue;
      }
      if (m.addedNodes) {
        for (j = 0; j < m.addedNodes.length; j++) {
          var n = m.addedNodes[j];
          if (isOurUiNode(n)) {
            if (n.nodeType === 1 && n.id !== 'ss-intel-bar' && !isIntendedMailSurface(n)) {
              try {
                sweepStrayUi();
              } catch (eSw) {}
            }
            continue;
          }
          if (n.nodeType === 1 && n.closest && (n.id === 'ss-dat-rates' || n.id === 'ss-dat-rates-btn' || n.closest('#ss-dat-rates, #ss-dat-rates-btn, a[data-ss-load]'))) continue;
          if (n.nodeType === 1 && isOffTargetSurface(n)) continue;
          if (
            n.nodeType === 1 &&
            n.matches &&
            n.matches('.h7, .adn, .gs, div.a3s, div.ii.gt, div.kv, .kQ, [data-legacy-message-id]')
          ) {
            kickExpandScan();
            return;
          }
          if (nodeMightHaveMc(n)) {
            var scanRoot = openThreadRoot();
            var hostEl = n.nodeType === 1 ? n : n.parentElement;
            var hostMsg =
              hostEl &&
              hostEl.closest &&
              (hostEl.closest('.h7') ||
                hostEl.closest('div.kv') ||
                hostEl.closest('.adn') ||
                hostEl.closest('.gs') ||
                hostEl.closest('[data-legacy-message-id]'));
            if (scanRoot && hostMsg && !nodeInScanMessages(hostMsg, hotMessages(scanRoot))) {
              if (hostMsg.removeAttribute) hostMsg.removeAttribute('data-ss-scanned');
              enqueueIdleMsg(hostMsg);
              continue;
            }
            schedule();
            return;
          }
        }
      }
      if (m.removedNodes && m.removedNodes.length) {
        for (j = 0; j < m.removedNodes.length; j++) {
          if (removedNeedsScan(m.removedNodes[j])) {
            schedule();
            return;
          }
        }
      }
    }
  });
  var strayObs = null;
  function armStrayWatch() {
    if (strayObs || !document.body || document.hidden) return;
    strayObs = new MutationObserver(function (muts) {
      var i;
      var j;
      for (i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        if (!added) continue;
        for (j = 0; j < added.length; j++) {
          var n = added[j];
          if (!n || n.nodeType !== 1) continue;
          if (!isOurUiNode(n) && !(n.querySelector && n.querySelector('.hwy-mc-wrap, .ss-intel-card, .ss-rate-wrap'))) continue;
          if (n.id === 'ss-intel-bar' || (n.closest && n.closest('#ss-intel-bar, #ss-hwy-c411-panel, #ss-hwy-c411-set-wrap'))) continue;
          if (!isIntendedMailSurface(n)) {
            try {
              sweepStrayUi();
            } catch (eSw2) {}
            return;
          }
        }
      }
    });
    strayObs.observe(document.body, { childList: true, subtree: true });
  }
  function disarmStrayWatch() {
    if (!strayObs) return;
    try {
      strayObs.disconnect();
    } catch (eDs) {}
    strayObs = null;
  }
  function armObserver() {
    try {
      obs.disconnect();
    } catch (e) {}
    if (document.hidden) {
      disarmStrayWatch();
      return;
    }
    armStrayWatch();
    if (isPaused()) {
      var wrap = document.getElementById('ss-hwy-c411-set-wrap');
      var host =
        (wrap && wrap.parentElement) ||
        document.querySelector('[role="banner"]') ||
        document.body;
      if (host) obs.observe(host, { childList: true, subtree: false });
      return;
    }
    var thread = openThreadRoot();
    var main = document.querySelector('[role="main"]');
    var threadOpts = {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'aria-expanded', 'aria-hidden'],
      attributeOldValue: true
    };
    if (thread) {
      obs.observe(thread, threadOpts);
      var pane = (thread.closest && thread.closest('.nH.bkK')) || main;
      if (pane && pane !== thread) obs.observe(pane, threadOpts);
      else if (main && main !== thread) obs.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'aria-hidden'] });
      return;
    }
    if (main) obs.observe(main, { childList: true, subtree: true });
    else if (document.body) obs.observe(document.body, { childList: true, subtree: true });
  }
  function start() {
    if (/highway\.com$/i.test(location.hostname) || location.hostname.indexOf('highway.com') >= 0) {
      startHwyPageHint();
      startHwyCopy();
      return;
    }
    if (/carrier411\.com$/i.test(location.hostname) || location.hostname.indexOf('carrier411.com') >= 0) {
      startC411PageHint();
      return;
    }
    if (!document.body) {
      setTimeout(start, 300);
      return;
    }
    function bindCopyFilter() {
      if (window.__ssHwyCopyBound) return;
      window.__ssHwyCopyBound = true;
      document.addEventListener(
        'copy',
        function (ev) {
          var sel = window.getSelection();
          if (!sel || sel.isCollapsed || !sel.rangeCount) return;
          var i;
          var hit = false;
          for (i = 0; i < sel.rangeCount; i++) {
            var range = sel.getRangeAt(i);
            var node = range.commonAncestorContainer;
            if (node.nodeType === 3) node = node.parentNode;
            if (!node) continue;
            if (node.nodeType === 1 && isHwyBadgeSkipClass(node.className)) {
              hit = true;
              break;
            }
            if (node.closest && node.closest('.hwy-mc-badges, .ss-intel-msg, #ss-intel-bar')) {
              hit = true;
              break;
            }
            if (node.querySelector && node.querySelector('.hwy-mc-badges')) {
              hit = true;
              break;
            }
          }
          if (!hit || !ev.clipboardData) return;
          var holder = document.createElement('div');
          for (i = 0; i < sel.rangeCount; i++) {
            holder.appendChild(sel.getRangeAt(i).cloneContents());
          }
          var cleaned = stripBadgeClassChunks(holder.innerHTML);
          var tmp = document.createElement('div');
          tmp.innerHTML = cleaned;
          var text = String(tmp.innerText || tmp.textContent || '')
            .replace(/[ \t\u00a0]{2,}/g, ' ')
            .replace(/\n{3,}/g, '\n\n');
          ev.preventDefault();
          ev.clipboardData.setData('text/plain', text);
          ev.clipboardData.setData('text/html', cleaned);
        },
        true
      );
    }
    bindCopyFilter();
    try {
      bindSumNavClear();
    } catch (eNavBind) {}
    resetHwyCacheOnUpdate();
    try {
      if (String(GM_getValue(SESSION_C411_KEY, '')) === '1') sessionC411 = true;
      if (String(GM_getValue(SESSION_C411_KEY, '')) === '0') sessionC411 = false;
      if (String(GM_getValue(SESSION_HWY_KEY, '')) === '1') sessionHwy = true;
      if (String(GM_getValue(SESSION_HWY_KEY, '')) === '0') sessionHwy = false;
    } catch (eSess) {}
    if (!isPaused()) probeSessions();
    window.addEventListener('resize', function () {
      if (isPaused()) return;
      var c = document.getElementById('ss-ss-callout');
      if (c) placeSsCallout(c);
      try {
        reflowIntelToPane();
      } catch (eRf) {}
      schedulePaintBar();
    });
    if (isPaused()) {
      injectSettingsBtn();
      armObserver();
    } else {
      scanNow();
      armObserver();
    }
    scheduleSettingsBtnRetry();
    window.addEventListener(
      'scroll',
      function () {
        noteScroll();
      },
      { capture: true, passive: true }
    );
    window.addEventListener('hashchange', kickScan);
    window.addEventListener('popstate', kickScan);
    document.addEventListener(
      'click',
      function (ev) {
        if (isPaused()) {
          injectSettingsBtn();
          return;
        }
        var n = ev.target;
        if (n && n.closest && n.closest('tr.zA')) kickScan();
        if (clickLooksLikeCollapsedMsg(ev) || clickLooksLikeExpandAll(ev)) kickExpandScan();
      },
      true
    );
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && lookupMcNum) {
        closeMcLookup();
        return;
      }
      if (ev.key === 'Escape' && panelEl) closePanel();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        persistCaches();
        obs.disconnect();
        disarmStrayWatch();
        cancelIdleDrain();
        cancelPaintBar();
        if (c411PaintTimer) {
          clearInterval(c411PaintTimer);
          c411PaintTimer = 0;
        }
        return;
      }
      if (isPaused()) {
        injectSettingsBtn();
        armObserver();
        return;
      }
      armObserver();
      scheduleIdleDrain();
      kickScan();
      probeSessions(true);
      refreshC411WrapsFromCache();
      armC411PaintWatch();
      retryClickedC411();
      if (c411BackedOff()) {
        c411LoginRefreshPending = false;
        retryAfterC411Backoff();
      }
      if (c411LoginRefreshPending && sessionC411 !== false) refreshOpenC411AfterLogin();
      if (hwyLoginRefreshPending && sessionHwy === true) refreshOpenHwyAfterLogin();
    });
    setInterval(function () {
      if (document.hidden || isPaused()) return;
      if ((sessionHwy === false && srcOn('hwy')) || (sessionC411 === false && srcOn('c411'))) probeSessions();
    }, PROBE_FAST_MS + 1000);
    window.addEventListener('focus', function () {
      if (isPaused()) return;
      probeSessions(true);
    });
  }
  start();
})();