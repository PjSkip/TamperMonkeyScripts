// ==UserScript==
// @name         Gmail Highway Carrier411 MC badges
// @namespace    shipsierra.highway.gmail
// @version      2026.52.2.8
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
  var SCRIPT_VERSION = '2026.52.2.8';
  var SCRIPT_TITLE = 'ShipSierra.com Carrier Check on Hwy/C411';
  var ORG_MC_KEY = 'ss_org_mc';
  var ORG_MC_NEED_KEY = 'ss_org_mc_need';
  var NOTES_VER_KEY = 'ss_notes_seen';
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
    '\u2022 Fail works again: it opens a reply to the last email in the thread, and it is Reply all when more people are on it\n\u2022 The Active age no longer restarts when FMCSA only moves a carrier from contract to common authority. If the authority really was inactive, the hover says when';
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
  // In front of the number also brackets, long dashes and the stars of plain-text bold: "MC (123456)", "*MC:* 123456".
  var MC_SEP = '(?:' + MC_GAP.replace(']*', '\\u2010-\\u2015()]') + '|(?<!\\s)\\*)*';
  // "MC", "M.C.", the same typed on a Cyrillic keyboard, or "Motor Carrier 123456". Then "number", "is", "no".
  var MC_WORD = '(?<![A-Za-z0-9_\\u0400-\\u04ff])(?:[M\\u041c](?:\\.\\s?)?[C\\u0421]|Motor\\s+Carrier(?=[^0-9]{0,14}[0-9]{5}))';
  var MC_HEAD = MC_WORD + MC_SEP + '(?:(?:is|no|num(?:ber)?)' + MC_SEP + '){0,2}';
  // Digits of one MC may be split by nbsp (signature pills); a normal space still separates.
  var MC_NBSP = '[\\u00a0\\u2007\\u202f\\u200b\\u200c\\u200d\\u2060\\ufeff]?';
  var MC_NUM = '[0-9](?:' + MC_NBSP + '[0-9]){3,7}';
  // "MC 1,234,567". Round amounts ("100,000 cargo") are not an MC.
  var MC_COMMA = '(?:[0-9]{1,2},)?[0-9]{3},(?!000)[0-9]{3}(?![0-9,])';
  var MC_RE = new RegExp(MC_HEAD + '(' + MC_NUM + '|' + MC_COMMA + ')(?!' + MC_NBSP + '[0-9])', 'gi');
  var MC_AFTER_RE = new RegExp('\\b(' + MC_NUM + ')' + MC_GAP + 'MC\\b', 'gi');
  // "MC: 13<br>7469": the first piece alone is too short to be an MC.
  var MC_SHORT_RE = new RegExp(MC_HEAD + '([0-9]{1,3})(?![0-9])', 'gi');
  // Both numbers behind both words: "MC/DOT 123456 / 3456789", "DOT/MC 3456789 / 123456".
  var MC_DOT_RE = /\bMC\s*#?\s*[/&]\s*(?:US\s?)?DOT[\s#:.()-]*(?:(?:no|numbers?)[\s#:.-]*)?([0-9]{4,8})(?=\s*[/|,&-]\s*(?:(?:US\s?)?DOT[\s#:]*)?[0-9]{5,8}(?![0-9]))/gi;
  var DOT_MC_RE = /\bDOT\s*#?\s*[/&]\s*MC[\s#:.()-]*(?:(?:no|numbers?)[\s#:.-]*)?[0-9]{5,8}\s*[/|,&-]\s*(?:MC[\s#:]*)?([0-9]{4,8})(?![0-9])/gi;
  var MC_TEST = new RegExp(MC_HEAD + '(?:[0-9]{4,8}(?![0-9])|' + MC_COMMA + ')|\\b[0-9]{4,8}' + MC_GAP + 'MC\\b|' + MC_DOT_RE.source + '|' + DOT_MC_RE.source, 'i');
  // The rest of a number that was split by a space or a line break.
  // Not when those digits start another number ("2,500", "24/7", "53'").
  var MC_MORE_RE = /\s+([0-9](?:[\u00a0\u2007\u202f]?[0-9])*)(?![0-9]|[,.:/-][0-9]|['"\u2019\u201d%])/y;
  var MC_ASK = /\bmc(?:\s*(?:#|no\.?|num(?:ber)?))?\b|\bmotor\s*carrier\b/i;
  var BARE_MC_REPLY = /^\s*#?\s*([0-9]{5,8})\s*\.?\s*$/;
  var BARE_RATE_REPLY = /^\s*\$?\s*([1-9]\d?,\d{3}|[1-9]\d{2,4})\s*\$?\s*[.!?]?\s*$/;
  var HWY_CHECK =
    "data:image/svg+xml,%3csvg%20width='13'%20height='13'%20viewBox='0%200%2013%2013'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cpath%20fill-rule='evenodd'%20clip-rule='evenodd'%20d='M6.30466%2012.2119C9.35139%2012.2119%2011.8212%209.74201%2011.8212%206.69529C11.8212%205.8144%2011.6148%204.98173%2011.2476%204.24303L6.49714%208.99348L5.93988%209.55074L5.38262%208.99348L2.95534%206.56621L4.06986%205.45169L5.93988%207.32171L10.3341%202.92748C9.32739%201.8513%207.89458%201.17871%206.30466%201.17871C3.25794%201.17871%200.788086%203.64857%200.788086%206.69529C0.788086%209.74201%203.25794%2012.2119%206.30466%2012.2119Z'%20fill='%2354C774'/%3e%3c/svg%3e";
  var HWY_X =
    "data:image/svg+xml,%3csvg%20width='13'%20height='13'%20viewBox='0%200%2013%2013'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3ccircle%20cx='6.5'%20cy='6.5'%20r='5.5'%20fill='%23E11D48'/%3e%3cpath%20d='M4.2%204.2L8.8%208.8M8.8%204.2L4.2%208.8'%20stroke='%23fff'%20stroke-width='1.55'%20stroke-linecap='round'/%3e%3c/svg%3e";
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
      looksLikeDollarAmount(text, digitStart, digits) ||
      // "need MC, 45000 lbs"
      /^\s*(?:lbs?|pounds?|kgs?|miles?)\b/i.test(String(text || '').slice(digitEnd, digitEnd + 12))
    );
  }

  var HWY_FIELD_META = {
    assessment: { label: 'Pass / Fail', source: 'Highway rules_assessment.summary.overall_result' },
    units: { label: 'Power units', source: 'Highway equipment_portfolio.total_observed_power_units' },
    safety: { label: 'Safety (BASIC)', source: 'Highway sms_basics.unsafe_driving_measure (Unsafe Driving)' },
    alerts: { label: 'Identity alerts (ID OK / Double broker)', source: 'Highway identity_alerts  -  open alerts and type' },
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
    authAge: { label: 'Authority age (Active 3y 4m)', source: 'Carrier411 authority status, and how long it has been active. Red: inactive, about to be revoked, a DOT under the limit, or a recent major change. Yellow: authority under the limit, but the DOT is older.' },
    dbReport: { label: 'Double broker report \ud83e\udd21', source: 'Red: a FreightGuard was filed for double brokering. Yellow: only a broker\'s comment says it.' },
    dbRisk: { label: 'Double broker risk (Carrier411 AI)', source: 'Carrier411 "Double brokering risk" alert. It is a guess, not a report.' },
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
      '.ss-intel-msg:not(#ss-intel-bar) .ss-intel-card .ss-intel-pills{overflow-x:clip;column-gap:calc(6px * var(--ss-z,1) + 15px);}' +
      '.ss-intel-msg:not(#ss-intel-bar) .ss-intel-card .ss-intel-pills > *{border-left:1px solid #dadce0;padding-left:10px;margin-left:-11px;}' +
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
      '#ss-intel-bar.ss-tight .ss-intel-card{padding:0 6px 0 4px;gap:4px;}' +
      '#ss-intel-bar.ss-tight .ss-intel-card .ss-intel-row{gap:1px;}' +
      '#ss-intel-bar.ss-tight .ss-intel-card .ss-intel-pills{gap:3px;}' +
      '#ss-intel-bar.ss-tight .ss-intel-card .hwy-mc-pill{padding:0 5px;}' +
      '#ss-intel-bar.ss-tight .ss-intel-card .hwy-mc-pill.ss-verdict{padding:0 6px;}' +
      '#ss-intel-bar.ss-tight .ss-intel-card .hwy-mc-hit + .hwy-c411-hit{padding-left:5px;margin-left:0;}' +
      // Too wide for one line: Highway and Carrier411 each start a line, one logo under the other.
      '#ss-intel-bar.ss-sum-wrap .ss-intel-card{align-items:flex-start !important;padding-top:2px;padding-bottom:2px;}' +
      '#ss-intel-bar.ss-sum-wrap .ss-intel-card .ss-intel-row{min-height:calc(19px * var(--ss-z,1));}' +
      '#ss-intel-bar.ss-sum-wrap .ss-intel-card .ss-intel-pills{flex-direction:column;align-items:flex-start;flex:0 1 auto;gap:2px;}' +
      '#ss-intel-bar.ss-sum-wrap .ss-intel-card .ss-intel-pills > *{flex:0 1 auto;flex-wrap:wrap;row-gap:2px;margin-left:0 !important;padding-left:0 !important;border-left:0;}' +
      '#ss-intel-bar.ss-sum-stack .ss-intel-card{flex-direction:column !important;}' +
      '#ss-intel-bar.ss-sum-stack .ss-intel-card .ss-intel-row{flex-wrap:wrap;}' +
      '#ss-intel-bar.ss-thin .ss-intel-card{padding-top:0;padding-bottom:0;}' +
      '#ss-intel-bar.ss-thin .ss-intel-card .hwy-mc-pill{height:calc(14px * var(--ss-z,1));line-height:calc(12px * var(--ss-z,1));}' +
      '#ss-intel-bar.ss-thin .ss-intel-card .hwy-mc-pill.ss-verdict,#ss-intel-bar.ss-thin .ss-intel-card .hwy-mc-pill.ss-fgbad{height:calc(15px * var(--ss-z,1));line-height:calc(13px * var(--ss-z,1));}' +
      '#ss-intel-bar .ss-intel-card .ss-intel-row > .ss-intel-name{min-width:28px;}' +
      '#ss-intel-bar.ss-tight .ss-intel-card .ss-copy-btn{width:12px;padding:0;}' +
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
      '.ss-partial-pop{position:absolute;z-index:2147483647;background:#fff;border:1px solid #dadce0;border-radius:8px;box-shadow:0 4px 14px rgba(60,64,67,.25);padding:8px 10px;font:12px/1.45 Roboto,Arial,sans-serif;color:#202124;width:260px;}' +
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
      '.ss-conn-tip{position:fixed !important;left:0;top:0;z-index:2147483647;pointer-events:none !important;background:#fff;border:1px solid #c5ced6;border-radius:10px;' +
      'padding:8px 10px;font:400 12px/17px Roboto,Arial,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;color:#202124;white-space:nowrap;' +
      'box-shadow:0 1px 2px rgba(60,64,67,.16),0 8px 20px rgba(60,64,67,.18);}' +
      '.ss-conn-tip .ss-tip-head,.ss-fast-tip .ss-tip-head{display:block;font-weight:800;color:#111;margin:0 0 3px;}' +
      '.ss-fast-tip{position:fixed;z-index:2147483647;max-width:380px;padding:8px 10px;border-radius:10px;box-sizing:border-box;' +
      'background:#fff;border:1px solid #c5ced6;color:#202124;font:400 12px/17px Roboto,Arial,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;' +
      'white-space:pre-wrap;pointer-events:none;' +
      'box-shadow:0 1px 2px rgba(60,64,67,.16),0 8px 20px rgba(60,64,67,.18);}' +
      '.ss-fast-tip .ss-tip-hwy{display:inline-block;margin-top:3px;padding:1px 6px;border-radius:4px;background:#fbf0da;color:#202124;font-weight:600;}' +
      '.ss-auth-card{position:fixed;z-index:2147483647;pointer-events:none;background:#ffffff;color:#1f2328;border:1px solid #dadce0;border-radius:10px;padding:11px 14px;font:400 11.5px/1.5 Roboto,Arial,sans-serif;box-shadow:0 6px 18px rgba(60,64,67,.18);max-width:470px;white-space:normal;text-align:left;box-sizing:border-box;}' +
      '.ss-auth-card .ss-auth-head{font-weight:700;margin:0 0 4px;font-size:12px;line-height:1.4;}' +
      '.ss-auth-card .ss-auth-head.ss-auth-fail{color:#b91c1c;}' +
      '.ss-auth-card .ss-auth-head.ss-auth-basic-mid{color:#9a6712;}' +
      '.ss-auth-card .ss-auth-head.ss-auth-pass{color:#1a6d38;}' +
      '.ss-auth-card .ss-auth-line{color:#1f2328;}' +
      '.ss-auth-card .ss-auth-line b{font-weight:700;}' +
      '.ss-auth-card .ss-auth-caret{position:absolute;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;}' +
      '.ss-auth-card.ss-auth-below .ss-auth-caret{top:-6px;border-bottom:6px solid #ffffff;}' +
      '.ss-auth-card.ss-auth-above .ss-auth-caret{bottom:-6px;border-top:6px solid #ffffff;}' +
      '#ss-hwy-c411-panel .ss-lu-top{margin:10px 12px 4px;}' +
      '#ss-hwy-c411-panel .ss-lu-row{display:flex;gap:6px;align-items:center;}' +
      '#ss-hwy-c411-panel .ss-lu-row input{flex:1;min-width:0;height:28px;padding:0 8px;border:1px solid #c5ced6;border-radius:6px;font:12px inherit;}' +
      '#ss-hwy-c411-panel .ss-lu-row button{height:28px;padding:0 10px;border:0;border-radius:6px;background:#1a73e8;color:#fff;font:700 12px inherit;cursor:pointer;}' +
      '#ss-hwy-c411-panel .ss-lu-err{margin:6px 0 0;color:#b91c1c;font-size:12px;}' +
      '#ss-hwy-c411-panel .ss-lu-err:empty{display:none;}' +
      '#ss-hwy-c411-panel .ss-lu-result{margin-top:8px;width:100%;max-width:100%;min-width:0;overflow:hidden;box-sizing:border-box;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-msg{display:flex !important;flex-direction:column !important;align-items:stretch !important;width:100% !important;max-width:100% !important;min-width:0 !important;overflow:hidden;padding:0 !important;box-sizing:border-box;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-card{position:relative;display:flex !important;flex-direction:column !important;align-items:stretch !important;width:100% !important;max-width:100% !important;min-width:0;overflow:hidden;box-sizing:border-box;padding:6px 8px 7px;gap:4px;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-row{display:flex !important;flex-wrap:wrap !important;align-items:center;gap:4px;max-width:100%;min-width:0;overflow:visible;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-name{flex:0 1 auto;min-width:0;max-width:100% !important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-mc,#ss-hwy-c411-panel .ss-lu-result .ss-intel-phone,#ss-hwy-c411-panel .ss-lu-result .ss-intel-sep,#ss-hwy-c411-panel .ss-lu-result .ss-intel-min,#ss-hwy-c411-panel .ss-lu-result .ss-lu-phone{flex:none;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-lu-phone{display:inline-flex;align-items:center;gap:4px;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-phone{font-size:11px;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-copy-btn{display:none !important;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-pills,#ss-hwy-c411-panel .ss-lu-result .hwy-mc-hit,#ss-hwy-c411-panel .ss-lu-result .hwy-c411-hit{display:flex !important;flex-wrap:wrap !important;align-items:center;align-content:flex-start;gap:3px;width:100%;max-width:100%;min-width:0;overflow:hidden;box-sizing:border-box;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-pills{width:100%;max-width:100%;}' +
      '#ss-hwy-c411-panel .ss-lu-result .ss-intel-card .ss-intel-pills > *{border-left:0;padding-left:0;margin-left:0;}' +
      '#ss-hwy-c411-panel .ss-lu-result .hwy-mc-logo{width:calc(14px * var(--ss-z,1));height:calc(14px * var(--ss-z,1));}' +
      '#ss-hwy-c411-panel .ss-lu-result .hwy-mc-pill{height:calc(18px * var(--ss-z,1));font-size:calc(10px * var(--ss-z,1));line-height:calc(16px * var(--ss-z,1));padding:0 calc(5px * var(--ss-z,1));}' +
      '#ss-hwy-c411-panel .ss-lu-result .hwy-mc-pill.ss-verdict,#ss-hwy-c411-panel .ss-lu-result .hwy-mc-pill.ss-fgbad{height:calc(20px * var(--ss-z,1));font-size:calc(10px * var(--ss-z,1));line-height:calc(18px * var(--ss-z,1));padding:0 calc(6px * var(--ss-z,1));}' +
      '#ss-hwy-c411-panel .ss-lu-result .hwy-mc-pill[data-ss-short]{font-size:0 !important;}' +
      '#ss-hwy-c411-panel .ss-lu-result .hwy-mc-pill[data-ss-short]::after{content:attr(data-ss-short);font-size:10px;font-weight:700;}' +
      '#ss-hwy-c411-panel .ss-lu-clear{margin-top:6px;height:24px;padding:0 8px;border:1px solid #c5ced6;border-radius:6px;background:#fff;color:#3c4043;font:600 11px inherit;cursor:pointer;}' +
      '.ss-intel-msg,.ss-intel-msg .ss-intel-card{width:fit-content !important;max-width:100% !important;}' +
      '#ss-intel-bar.ss-sum-bar{max-width:none !important;}' +
      '#ss-intel-bar .ss-intel-card{max-width:var(--ss-bw,100%) !important;}' +
      '.ss-intel-msg{display:inline-flex !important;}' +
      '#ss-intel-bar.ss-sum-bar{display:inline-flex !important;}' +
      '.ss-share-btn{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;margin:0 0 0 4px;padding:0;border:0;border-radius:6px;background:transparent;color:#3c4043;cursor:pointer;flex:none;}' +
      '.ss-intel-msg:is(:not(#ss-intel-bar),.ss-sum-wrap) .ss-intel-card:has(> .ss-share-btn){position:relative;padding-right:34px;}' +
      '.ss-intel-msg:is(:not(#ss-intel-bar),.ss-sum-wrap) .ss-share-btn{position:absolute;top:4px;right:5px;margin:0;}' +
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
      '#ss-hwy-c411-panel .ss-set-search{display:block;margin:8px 4px;padding:6px 10px;border:1px solid #cdd5dc;border-radius:8px;width:calc(100% - 8px);box-sizing:border-box;font:13px/1.3 inherit;background:#fff;}' +
      '#ss-hwy-c411-panel .ss-set-body{flex:1 1 auto;overflow:auto;overflow-x:hidden;padding:6px 8px;min-height:240px;min-width:0;max-width:100%;box-sizing:border-box;}' +
      '#ss-hwy-c411-panel .ss-set-sec{margin:8px 4px 4px;padding:6px 8px 4px;border:1px solid #c5ced6;border-radius:10px;background:#e6ebf0;}' +
      '#ss-hwy-c411-panel:not(.ss-adv) .ss-adv-page,#ss-hwy-c411-panel.ss-adv > :not(.ss-set-head,.ss-adv-page){display:none;}' +
      '#ss-hwy-c411-panel .ss-adv-open,#ss-hwy-c411-panel .ss-adv-back{border:0;background:none;color:#1a73e8;font:600 13px inherit;text-align:left;cursor:pointer;}' +
      '#ss-hwy-c411-panel .ss-adv-open{padding:11px 16px;border-top:1px solid #c5ced6;background:#cfd6de;}' +
      '#ss-hwy-c411-panel .ss-adv-back{padding:6px 4px;}' +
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

  // ==== Small helpers ====
  const DAY = 86400000;
  const read = (key, def) => {
    try {
      return GM_getValue(key, def);
    } catch (e) {
      return def;
    }
  };
  // Every save is copied to every open Gmail tab, so only real changes are written.
  const save = (key, v) => {
    try {
      if (GM_getValue(key) !== v) GM_setValue(key, v);
    } catch (e) {}
  };
  const parseObj = (raw) => {
    try {
      const o = JSON.parse(raw);
      return o && typeof o === 'object' && !Array.isArray(o) ? o : null;
    } catch (e) {
      return null;
    }
  };
  const readObj = (key) => parseObj(read(key, '{}'));
  const saveObj = (key, o) => save(key, JSON.stringify(o));
  const quiet = (fn) => {
    try {
      return fn();
    } catch (e) {}
  };
  const uniq = (list) => [...new Set(list)];
  const squash = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const lower = (s) => String(s || '').toLowerCase();
  const isNum = (v) => v != null && v !== '' && !isNaN(Number(v));
  const isObj = (o) => !!o && typeof o === 'object';
  const inGmail = () => /mail\.google|inbox\.google/i.test(location.hostname);
  function digits(s) {
    return String(s || '').replace(/\D/g, '');
  }
  function normMc(s) {
    const d = digits(s);
    return d ? String(Number(d)) : '';
  }
  function el(tag, cls, text, attrs) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v));
    return n;
  }
  function onTap(n, fn) {
    n.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      fn(ev);
    });
    return n;
  }

  // ==== Carrier names ====
  function cleanCarrierName(v) {
    const s = squash(v);
    return /^(n\/?a|none|null|undefined|-|unknown)$/i.test(s) || /^mc\s*#?\s*\d+$/i.test(s) ? '' : s;
  }
  const NAME_KEYS = ['legal_name', 'legalName', 'dba_name', 'dbaName', 'dba', 'name', 'company_name', 'companyName', 'carrier_name', 'carrierName'];
  function nameFromCarrierObj(obj) {
    if (!isObj(obj)) return '';
    const own = NAME_KEYS.map((k) => cleanCarrierName(obj[k])).find(Boolean);
    return own || [obj.carrier, obj.company, obj.carrier_detail, obj.carrierDetail, obj.data].map(nameFromCarrierObj).find(Boolean) || '';
  }
  function pickC411Name(html, plain) {
    const labeled = plain.match(/(?:Legal Name|Company Name|Carrier Name|DBA(?:\s+Name)?)\s*[:\-]\s*(.+?)(?=\s+(?:USDOT|US DOT|MC\b|DOT\b|DBA|Safety|Operating|Sign out|My carriers)|$)/i);
    if (labeled && cleanCarrierName(labeled[1])) return cleanCarrierName(labeled[1]);
    const title = html.match(/<title[^>]*>([^<]+)/i);
    const t = title ? cleanCarrierName(title[1].replace(/\s*[\|\-].*$/, '').replace(/carrier\s*411/gi, '')) : '';
    return /sign in|log in|login|my carriers/i.test(t) ? '' : t;
  }
  function carrierDisplayName(mc, st) {
    return cleanCarrierName(st?.hwy?.name) || cleanCarrierName(st?.fg?.name) || cleanCarrierName(getC411Cached(mc)?.name);
  }

  // ==== Your company MC and other ignored MCs (one comma separated setting, company MC first) ====
  let ignoreListMem = null;
  function parseMcList(raw) {
    const parts = String(raw || '').split(/[^0-9]+/).filter((p) => p && p.length <= 9);
    return uniq(parts.map(normMc)).filter((n) => n && n !== '0');
  }
  function loadIgnoreList() {
    return ignoreListMem || (ignoreListMem = parseMcList(read(ORG_MC_KEY, '')));
  }
  function saveOrgTyped(list) {
    const clean = parseMcList(list.join(','));
    save(ORG_MC_KEY, clean.join(', '));
    ignoreListMem = null;
    return clean;
  }
  function removeIgnoreMc(mc) {
    const list = loadIgnoreList();
    if (list.includes(mc)) saveOrgTyped(list.filter((x) => x !== mc));
    if (list[0] === mc) setOrgMcNeeded(true);
  }
  function loadOrgMc() {
    return loadIgnoreList()[0] || '';
  }
  let orgMcNeedMem = null;
  function orgMcNeeded() {
    if (orgMcNeedMem === null || (!orgMcNeedMem && !loadOrgMc())) orgMcNeedMem = String(read(ORG_MC_NEED_KEY, '')) === '1' || !loadOrgMc();
    return orgMcNeedMem;
  }
  function setOrgMcNeeded(on) {
    orgMcNeedMem = !!on;
    save(ORG_MC_NEED_KEY, on ? '1' : '0');
  }
  function dropOrgMcWraps(n) {
    (openThreadRoot() || document).querySelectorAll('.hwy-mc-wrap[data-hwy-mc="' + n + '"]').forEach(unwrapToText);
    schedulePaintBar();
  }
  // Saves the company MC (first) and keeps the extra ignored MCs after it.
  function saveOrgMc(mc) {
    const n = normMc(mc);
    if (!n) return '';
    saveOrgTyped([n].concat(loadIgnoreList().slice(1)));
    setOrgMcNeeded(false);
    dropOrgMcWraps(n);
    return n;
  }
  function renderIgnoreList(host) {
    if (!host) return;
    const list = loadIgnoreList();
    host.replaceChildren(el('div', 'ss-ign-title', 'Ignored everywhere (no bar, no badge):'));
    if (!list.length) host.append(el('div', 'ss-ign-empty', 'None yet.'));
    list.forEach((mc, i) => {
      const row = el('div', 'ss-ign-row', null, { 'data-ss-ign': mc });
      const x = el('button', 'ss-ign-x', 'Remove', { type: 'button', title: 'Stop ignoring MC ' + mc });
      onTap(x, () => {
        removeIgnoreMc(mc);
        rescanAfterIgnoreChange();
        const inp = panelEl && panelEl.querySelector('.ss-org-mc');
        if (inp) inp.value = loadIgnoreList().join(', ');
        renderIgnoreList(host);
      });
      row.append(el('span', 'ss-ign-mc', 'MC ' + mc), el('span', 'ss-ign-why', i ? 'Added by you' : 'Your company MC'), x);
      host.append(row);
    });
  }
  function refreshIgnoreListUi() {
    renderIgnoreList(document.getElementById('ss-ign-list'));
  }
  function rescanAfterIgnoreChange() {
    document.querySelectorAll('[data-ss-scanned]').forEach((n) => n.removeAttribute('data-ss-scanned'));
    kickScan();
    schedulePaintBar();
  }

  // ==== Sign-in state for both sites: true / false / null (not known yet). Shared by all tabs. ====
  const SITES = {
    hwy: { name: 'Highway.com', alt: 'Highway', logo: HWY_LOGO, login: HWY_LOGIN_URL, key: SESSION_HWY_KEY },
    c411: { name: 'Carrier411', alt: 'Carrier411', logo: C411_LOGO, login: C411_LOGIN_URL, key: SESSION_C411_KEY }
  };
  const session = { hwy: null, c411: null };
  const signedOut = (site) => session[site] === false && srcOn(site);
  const loginRefreshPending = { hwy: false, c411: false };
  const loginOpened = {};
  const loginDone = {};
  function noticeReasons() {
    if (isPaused()) return ['Carrier Vetting is paused'];
    const out = orgMcNeeded() ? ['Enter your company MC'] : [];
    return out.concat(['hwy', 'c411'].filter(signedOut).map((s) => 'Sign in to ' + SITES[s].name));
  }
  function setSession(site, ok, fromStore) {
    const was = session[site];
    if (!fromStore) save(SITES[site].key, ok ? '1' : '0');
    session[site] = ok;
    syncMcBadge();
    if (was === ok) return;
    if (site === 'c411' && ok) dropC411LoginCache();
    paintLoginNotes(was === false && ok ? site : '');
    if (site === 'c411') ok ? refreshOpenC411AfterLogin() : showC411LoggedOut();
    else if (was === false && ok) refreshOpenHwyAfterLogin();
  }
  // Every MC that has a badge or a bar card in the open thread.
  function threadMcs(shownOnly) {
    const host = openThreadRoot();
    if (!host || !inGmail()) return [];
    const nodes = [...host.querySelectorAll('.hwy-mc-wrap[data-hwy-mc], .ss-intel-card[data-ss-mc]')];
    return uniq(nodes.filter((n) => !shownOnly || isShown(n)).map((n) => n.getAttribute('data-hwy-mc') || n.getAttribute('data-ss-mc')));
  }
  const fgGood = (fg) => !!fg && !fg.login && !fg.error;
  function showC411LoggedOut() {
    threadMcs().forEach((mc) => {
      const st = mcStore[mc];
      if (!st || fgGood(st.fg)) return;
      st.fg = { ok: false, hasFg: false, login: true };
      notifyMc(mc);
    });
  }
  // A hidden tab waits until it is shown.
  function readyToRefresh(site) {
    if (isPaused() || !inGmail()) return false;
    loginRefreshPending[site] = document.hidden;
    return !document.hidden;
  }
  function refreshOpenC411AfterLogin() {
    if (!readyToRefresh('c411')) return;
    threadMcs(true).forEach((mc) => {
      const st = mcStore[mc];
      if (fgGood(st?.fg)) return;
      const hit = getC411Cached(mc);
      if (hit) return applyC411ToMc(mc, hit);
      if (c411Inflight[mc]) return;
      if (st) Object.assign(st, { _gotFg: false, fg: null });
      ensureMc(mc);
    });
  }
  function refreshOpenHwyAfterLogin() {
    if (!readyToRefresh('hwy')) return;
    Object.keys(mcStore).forEach((mc) => {
      if (mcStore[mc]?.hwy?.login && !inflight[mc]) relookupHwy(mc);
    });
  }
  function makeLoginNote(site) {
    const s = SITES[site];
    const done = session[site] !== false;
    const row = el('div', 'ss-login-note' + (done ? ' ss-login-done' : ''), null, { 'data-ss-login': site });
    row.append(logoImg(s.logo, s.alt), el('span', 'ss-login-lab', done ? 'Signed in to ' + s.name + ' \u2713' : 'Sign in to ' + s.name + ' for results.'));
    if (done) return row;
    const pill = el('span', 'hwy-mc-pill hwy-mc-wait', loginOpened[site] ? 'Waiting\u2026' : 'Log In', {
      title: 'Opens the sign-in page. This note clears by itself once you are signed in.'
    });
    onTap(pill, () => {
      loginOpened[site] = true;
      pill.textContent = 'Waiting\u2026';
      window.open(s.login, '_blank', 'noopener');
    });
    row.append(pill);
    return row;
  }
  function paintLoginNotes(justSignedIn) {
    if (justSignedIn) {
      delete loginOpened[justSignedIn];
      loginDone[justSignedIn] = true;
      setTimeout(() => {
        delete loginDone[justSignedIn];
        paintLoginNotes();
      }, 3000);
    }
    if (!panelEl) return;
    const notes = ['hwy', 'c411'].filter((s) => srcOn(s) && (session[s] === false || loginDone[s]));
    let host = panelEl.querySelector('.ss-login-notes');
    if (!notes.length) return host && host.remove();
    if (!host) {
      host = el('div', 'ss-login-notes');
      panelEl.querySelector('.ss-set-head').after(host);
    }
    host.replaceChildren(...notes.map(makeLoginNote));
  }
  function probeHwySession() {
    gmGet(searchUrl(1), null).then(
      () => setSession('hwy', true),
      (err) => err.sure && setSession('hwy', false)
    );
  }
  let c411Probing = false;
  function probeC411Session(tries = 0) {
    if (c411Probing || c411BackedOff()) return;
    c411Probing = true;
    gmGetHtml(C411_HOME_URL)
      .finally(() => (c411Probing = false))
      .then(
        (html) => {
          if (isC411Challenge(html)) return noteC411Blocked();
          if (parseC411Page(html).login) return setSession('c411', false);
          if (c411LooksSignedIn(html)) c411Answered();
        },
        (err) => {
          if (c411IsBlock(err)) return noteC411Blocked();
          // Cloudflare sometimes challenges this request; without a retry the sign-in state stays unknown.
          if (tries < 2) setTimeout(probeC411Session, 4000 * (tries + 1), tries + 1);
        }
      );
  }
  // One probe a minute covers all tabs. While signed out: every 30 s, or 5 s after coming back / clicking Log In.
  const PROBE_AT_KEY = 'ss_probe_at';
  const PROBE_FAST_MS = 5000;
  function probeSessions(fast) {
    const out = signedOut('hwy') || signedOut('c411');
    const gap = !out ? 60000 : fast || loginOpened.hwy || loginOpened.c411 ? PROBE_FAST_MS : 30000;
    const now = Date.now();
    const last = Number(read(PROBE_AT_KEY, 0)) || 0;
    if (last && now >= last && now - last < gap) return;
    save(PROBE_AT_KEY, now);
    // While one site is signed out, only that one is asked again.
    if (out ? signedOut('hwy') : srcOn('hwy')) probeHwySession();
    if (out ? signedOut('c411') : srcOn('c411')) probeC411Session();
  }
  // The red count on the settings button.
  function syncMcBadge() {
    const btn = document.getElementById('ss-hwy-c411-set-btn');
    if (!btn) return;
    const n = noticeReasons().length;
    const paused = isPaused();
    let b = document.getElementById('ss-hwy-c411-mc-badge');
    btn.classList.toggle('ss-btn-paused', paused);
    if (!n) return b && b.remove();
    if (!b) btn.append((b = el('span', 'ss-mc-badge', '', { id: 'ss-hwy-c411-mc-badge', 'aria-label': 'Open Settings' })));
    const label = paused ? 'II' : String(n);
    if (b.textContent !== label) b.textContent = label;
    b.classList.toggle('ss-badge-paused', paused);
  }
  function shouldIgnore(mc) {
    const n = normMc(mc);
    if (!n) return false;
    const own = loadIgnoreList();
    if (own.includes(n)) return true;
    // A cut-off preview ("MC 1234...") of an ignored longer number.
    if (!own.some((o) => o.length > n.length && o.startsWith(n))) return false;
    const memo = memoTask().ign;
    if (!memo.has(n)) {
      memo.set(
        n,
        [...(openThreadRoot() || document).querySelectorAll('.iA.g6, .y2')].some((sn) => {
          const t = sn.textContent.replace(/[\s\u2026.]+$/, '');
          return t.endsWith(n) && !/\d$/.test(t.slice(0, -n.length));
        })
      );
    }
    return memo.get(n);
  }

  // ==== Text shown on pills and copied to the clipboard ====
  const copyMcText = (mc) => (normMc(mc) ? 'MC ' + normMc(mc) : '');
  function formatUsdAmount(n) {
    const v = Math.round(Number(n));
    return isFinite(v) && v >= 0 ? '$' + v.toLocaleString('en-US') : '';
  }
  const copyMcRateText = (mc, amount) => [copyMcText(mc), formatUsdAmount(amount)].filter(Boolean).join(' ');
  const clipText = (text) => quiet(() => GM_setClipboard(text, 'text'));
  const padMcLine = (mc) => (digits(mc) ? 'MC ' + digits(mc).padStart(6, '0') : '');
  const docketFromMc = (mc) => 'MC' + digits(mc).padStart(6, '0');
  function carrierClipboardText(name, mc, dot, mcList) {
    const mcs = uniq([mc].concat(mcList || []).map(normMc)).filter(Boolean);
    return [squash(name) || padMcLine(mc) || 'MC', ...mcs.map(padMcLine), digits(dot) ? 'DOT ' + digits(dot) : ''].filter(Boolean).join('\n');
  }
  const formatSafety = (n) => (isNum(n) ? String(Number(n)) : '?');
  const safetyPillText = (n) => 'Safety ' + formatSafety(n);
  function unitsPillText(n) {
    if (n == null || n === '') return '? units';
    return Number(n) === 1 ? '1 unit' : (isNum(n) ? Number(n) : n) + ' units';
  }

  // ==== Dates. Carrier411 writes "AUG 12, 2026", "8/12/26" or "2026-08-12". ====
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MONTH_DATE = '[A-Za-z]{3,9}\\.?\\s+\\d{1,2},?\\s+\\d{4}';
  // Returns [year, month 1-12, day] or null.
  function readDate(s) {
    const t = squash(s);
    const year = (y) => (Number(y) < 100 ? 2000 : 0) + Number(y);
    let m = t.match(/^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{2,4})$/);
    if (m) {
      const mo = MONTHS.findIndex((x) => lower(x).startsWith(lower(m[1]).slice(0, 3))) + 1;
      return mo && m[1].length > 2 ? [year(m[3]), mo, Number(m[2])] : null;
    }
    if ((m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return [Number(m[1]), Number(m[2]), Number(m[3])];
    if ((m = t.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/))) return [year(m[3]), Number(m[1]), Number(m[2])];
    return null;
  }
  function compactFgDate(s) {
    const d = readDate(s);
    return d ? d[1] + '/' + d[2] + '/' + String(d[0]).slice(-2) : squash(s);
  }
  function parseAuthDate(s) {
    const d = readDate(s);
    return d && new Date(d[0], d[1] - 1, d[2]);
  }
  function monthsSinceDate(d) {
    return d && !isNaN(d) ? Math.max(0, (Date.now() - d) / ((DAY * 365.25) / 12)) : null;
  }
  const monthName = (n, len) => (MONTHS[n - 1] || '').slice(0, len);
  function authDateShort(s) {
    const d = parseAuthDate(s);
    return d ? monthName(d.getMonth() + 1, 3) + ' ' + d.getDate() + ', ' + d.getFullYear() : squash(s);
  }
  function authAgeShort(months) {
    if (!isNum(months)) return '';
    let y = Math.floor(months / 12);
    let m = Math.round(months - y * 12);
    if (m === 12) [y, m] = [y + 1, 0];
    return [y && y + 'y', m && m + 'm'].filter(Boolean).join(' ') || '<1m';
  }
  const authAgeLabel = (months) => ('Active ' + authAgeShort(months)).trim();

  // ==== Pills built from one value: { text, cls, title } ====
  function compactAssessment(label) {
    const l = lower(label);
    if (l === 'pass') return 'Pass';
    const hit = [['partial', 'Partial'], ['incomplete', 'Inc'], ['no mc', 'None'], ['sign', 'Sign in'], ['lookup', 'Error'], ['fail', 'Fail']].find((p) => l.includes(p[0]));
    return hit ? hit[1] : label || ' - ';
  }
  const isHwyFailLabel = (label) => lower(label).includes('fail') && !lower(label).includes('lookup');
  function pillClass(assessment) {
    const a = lower(assessment);
    if (isHwyFailLabel(a)) return 'hwy-mc-fail';
    return a.includes('partial') ? 'hwy-mc-partial' : a === 'pass' ? 'hwy-mc-pass' : 'hwy-mc-wait';
  }
  function unitsClass(fleet) {
    if (!isNum(fleet)) return 'hwy-mc-wait';
    return Number(fleet) >= loadThresh().unitsMin ? 'hwy-mc-units-ok' : 'hwy-mc-units-low';
  }
  function moneyShort(n) {
    const v = Number(n);
    if (!isFinite(v) || v < 0) return null;
    if (v >= 1000000) return '$' + Math.round(v / 100000) / 10 + 'm';
    return '$' + (v >= 1000 ? Math.round(v / 1000) + 'k' : Math.round(v));
  }
  function cargoPill(amount) {
    const s = isNum(amount) && moneyShort(amount);
    if (!s) return null;
    if (Number(amount) === 0) return { text: 'Cargo none', cls: 'hwy-mc-fail', title: 'No cargo insurance on file' };
    const short = (x) => moneyShort(x).slice(1).toUpperCase();
    const k = Number(loadThresh().cargoMinK);
    const min = k >= 0 ? k * 1000 : 100000;
    const ok = Number(amount) >= min;
    const text = 'Cargo INS ' + short(amount);
    return { text, cls: ok ? 'hwy-mc-pass' : 'hwy-mc-fail', title: ok ? 'Cargo insurance ' + short(amount) : text + ' is below ' + short(min) };
  }
  function liabilityPill(amount, label, title, clsFor) {
    const s = isNum(amount) && moneyShort(amount);
    const n = Number(amount);
    return s ? { text: label + ' ' + s, cls: clsFor(n), title: title + ' ' + (n > 0 ? '$' + n.toLocaleString() : 'none on file') } : null;
  }
  const bipdPill = (amount) => liabilityPill(amount, 'Auto', 'Auto insurance', (n) => (n >= 750000 ? 'hwy-mc-pass' : n > 0 ? 'hwy-mc-basic-mid' : 'hwy-mc-fail'));
  const glPill = (amount) => liabilityPill(amount, 'Gen Liab Ins', 'General liability', (n) => (n > 0 ? 'hwy-mc-pass' : 'hwy-mc-fail'));
  const DB_REPORT = '\ud83e\udd21 Double broker report';
  function alertPill(info) {
    if (!info || !isNum(info.count)) return null;
    const n = Number(info.count);
    if (n <= 0) return { text: 'ID OK', cls: 'hwy-mc-pass', title: 'No open Highway identity alerts' };
    const types = lower((info.types || []).join(' '));
    const kind = [['double', DB_REPORT, 'double brokering'], ['hostage', 'HOSTAGE', 'hostage load'], ['theft', 'THEFT', 'identity theft']].find((k) => types.includes(k[0]));
    if (kind) return { text: kind[1], cls: 'hwy-mc-fail', title: 'Highway identity alert: ' + kind[2] };
    return { text: 'ID ' + n, cls: 'hwy-mc-fail', title: n + ' open Highway identity alert(s)' };
  }
  function ratingPill(v) {
    const s = lower(v);
    const has = (x) => s.includes(x);
    const short = has('unsat') ? 'UNSAT' : has('cond') ? 'COND' : has('sat') ? 'SAT' : !s || s === 'none' || has('not') ? 'NR' : null;
    const cls = short === 'SAT' ? 'hwy-mc-pass' : short === 'NR' ? 'hwy-mc-wait' : 'hwy-mc-fail';
    return short && { text: short, cls, title: 'Carrier411 safety rating ' + String(v) };
  }
  function safetyClass(score) {
    if (!isNum(score)) return 'hwy-mc-wait';
    const n = Number(score);
    const t = loadThresh();
    if (n <= t.safetyGreen) return 'hwy-mc-pass';
    return n <= t.safetyRed && n <= t.safetyYellow ? 'hwy-mc-basic-mid' : 'hwy-mc-fail';
  }
  // Safety hover: the score, then crashes and unsafe driving violations, newest first.
  function safetyTip(hwy) {
    const head = hwy.safety != null ? (hwy.safetyParts?.[0]?.label || 'Safety') + ' score ' + formatSafety(hwy.safety) : 'Highway safety score';
    return [head, safetyLogs[hwy.id]?.text || (hwy.id ? 'Loading crashes and violations' : ''), hwy.safetyDate && 'Score from ' + compactFgDate(hwy.safetyDate)].filter(Boolean).join('\n');
  }
  function safetyLogText(violations, crashes) {
    const hits = (list, key) => (list || []).filter((x) => x?.[key]).sort((a, b) => String(b[key]).localeCompare(String(a[key])));
    const datesLine = (list) => list.slice(0, 8).join(', ') + (list.length > 8 ? ' +' + (list.length - 8) + ' more' : '');
    const hurt = (c) => [Number(c.fatalities) > 0 && plural(c.fatalities, 'death'), Number(c.injuries) > 0 && c.injuries + ' injured'].filter(Boolean).join(', ');
    const crashed = hits(crashes?.records, 'report_date').map((c) => compactFgDate(c.report_date) + (hurt(c) ? ' (' + hurt(c) + ')' : ''));
    const kinds = {};
    const unsafe = hits(violations?.unsafe_driving?.violations, 'inspection_date');
    unsafe.forEach((v) => {
      // "Speeding 2" and "Speeding 3" share a line: the number only stands for how far over the limit.
      const kind = String(v.group_description || 'Other').replace(/\s+\d+$/, '');
      const mph = grab(v.section_description, /(\d+(?:\s*-\s*\d+| or more)?) (?:miles per hour|mph)/i).replace(' or more', '+');
      const note = mph ? mph + ' mph over' : /\b(work|construction)\b.*\bzone\b/i.test(v.section_description) ? 'work zone' : '';
      (kinds[kind] = kinds[kind] || []).push(compactFgDate(v.inspection_date) + (note ? ' (' + note + ')' : ''));
    });
    return [crashed.length ? 'Crashes: ' + crashed.length + '  -  ' + datesLine(crashed) : 'No crashes', unsafe.length ? 'Unsafe driving violations: ' + unsafe.length : 'No unsafe driving violations']
      .concat(Object.keys(kinds).map((k) => '\u2022 ' + k + ': ' + datesLine(kinds[k])))
      .join('\n');
  }
  // One read per carrier and tab, the first time its Safety pill is hovered.
  const safetyLogs = {};
  function loadSafetyLog(mc, id, then) {
    if (!id || safetyLogs[id]) return;
    const log = (safetyLogs[id] = { text: '' });
    Promise.all(['violations', 'crashes'].map((p) => gmGet(HWY_API + 'carriers/' + enc(id) + '/' + p, mc))).then(
      (got) => (log.text = safetyLogText(...got)),
      () => {
        log.text = 'Crashes and violations did not load. Hover again to retry.';
        setTimeout(() => delete safetyLogs[id], 3000);
      }
    ).then(then);
  }
  function logoImg(src, alt) {
    const img = el('img', 'hwy-mc-logo', null, { src, alt: alt || '', width: 16, height: 16, decoding: 'async', draggable: 'false' });
    return img;
  }

  // ==== Settings ====
  const DEFAULT_THRESH = { unitsMin: 10, cargoMinK: 100, safetyGreen: 0, safetyYellow: 3, safetyRed: 3, authAgeYears: 1, changeYears: 5 };
  const HWY_ON = 'assessment units safety alerts -cargo -bipd -gl connection dnu domain -truckPlate -trailerPlate -truckVin';
  const C411_ON = 'fg dbReport authAge -dbRisk loss -rating -related';
  const rowsFrom = (spec) => spec.split(' ').map((id) => ({ id: id.replace('-', ''), on: id[0] !== '-' }));
  // One-time moves for older saved settings. The flag is saved so a later choice is kept.
  const MIGRATIONS = {
    equipMig: (s) => s.hwy.forEach((r) => /^(truckPlate|trailerPlate|truckVin)$/.test(r.id) && (r.on = false)),
    msgDepthMigrated10: (s) => s.msgDepth === 20 && (s.msgDepth = 10),
    displayMigratedSummary: (s) => (s.display = 'summary'),
    displayMigratedSummary22: (s) => (s.display = 'summary'),
    dbRiskOff: (s) => s.c411.forEach((r) => r.id === 'dbRisk' && (r.on = false))
  };
  function mergeThresh(got) {
    const num = (k) => (isNum(got?.[k]) ? Number(got[k]) : DEFAULT_THRESH[k]);
    return Object.fromEntries(Object.keys(DEFAULT_THRESH).map((k) => [k, num(k)]));
  }
  // Saved order and on/off. A pill added since goes after its neighbour in the default order.
  function mergeRows(spec, got) {
    const def = rowsFrom(spec);
    const list = Array.isArray(got) ? got : [];
    const ids = uniq(list.map((x) => x?.id)).filter((id) => def.some((d) => d.id === id));
    def.forEach((d, i) => ids.includes(d.id) || ids.splice(i ? ids.indexOf(def[i - 1].id) + 1 : 0, 0, d.id));
    return ids.map((id) => {
      const on = list.find((x) => x?.id === id)?.on;
      return typeof on === 'boolean' ? { id, on } : def.find((d) => d.id === id);
    });
  }
  function mergeSettings(saved) {
    const s = saved || {};
    const size = (v) => ([1, 2, 3].includes(Number(v)) ? Number(v) : 2);
    const out = {
      paused: !!s.paused,
      ui: 'bar',
      display: s.display === 'email' ? 'email' : 'summary',
      barSize: size(s.barSize),
      barSizeEmail: size(s.barSizeEmail || s.barSize),
      msgDepth: clampMsgDepth(s.msgDepth),
      layoutVer: 1,
      shareIcon: s.shareIcon !== false,
      hwy: mergeRows(HWY_ON, s.hwy),
      c411: mergeRows(C411_ON, s.c411),
      thresh: mergeThresh(s.thresh),
      src: { hwy: s.src?.hwy !== false, c411: s.src?.c411 !== false }
    };
    Object.keys(MIGRATIONS).forEach((k) => (out[k] = s[k] === 1 ? 1 : 0));
    return out;
  }
  let settingsMem = null;
  function loadSettings() {
    if (settingsMem) return settingsMem;
    const raw = read(SETTINGS_KEY, 'null');
    const parsed = parseObj(!raw || raw === 'null' ? read('hwy_c411_badge_settings_v2', 'null') : raw);
    const s = (settingsMem = mergeSettings(parsed));
    const todo = Object.keys(MIGRATIONS).filter((k) => !s[k]);
    todo.forEach((k) => {
      MIGRATIONS[k](s);
      s[k] = 1;
    });
    if (todo.length || (parsed && (!parsed.layoutVer || (parsed.ui && parsed.ui !== 'bar')))) saveSettings(s);
    return s;
  }
  function saveSettings(s) {
    settingsMem = s;
    saveObj(SETTINGS_KEY, s);
    quiet(s.paused ? applyPausedState : applyUiMode);
  }
  const loadThresh = () => loadSettings().thresh;
  const isPaused = () => loadSettings().paused;
  // 'summary' = one bar for the open thread (default), 'email' = a bar on top of each email.
  const summaryMode = () => loadSettings().display === 'summary';
  const shareIconOn = () => loadSettings().shareIcon;
  // A source that is off: no lookups, no chips, no sign-in notices, and saved results are hidden.
  const srcOn = (which) => loadSettings().src[which];
  const extrasOn = (which, ids) => loadSettings()[which].some((x) => x.on && ids.includes(x.id));
  const settingsSig = () => JSON.stringify([loadSettings().hwy, loadSettings().c411, loadSettings().src, loadThresh()]);

  // ==== MC numbers in text ====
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
      var all = readCache('hwy');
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
  // Every MC number in a text, in order: "MC 123456", "123456 MC", "MC/DOT 123456 / 3456789", or split by a space or
  // line break ("MC 1234<br>56").
  function findMcMatches(text) {
    const s = String(text || '');
    const out = [];
    const own = (n) => loadIgnoreList().includes(normMc(n));
    [MC_DOT_RE, DOT_MC_RE, MC_RE, MC_AFTER_RE, MC_SHORT_RE].forEach((rx) => {
      rx.lastIndex = 0;
      for (let m; (m = rx.exec(s)); ) {
        const digitStart = m.index + m[0].lastIndexOf(m[1]);
        let digitEnd = digitStart + m[1].length;
        let end = m.index + m[0].length;
        let num = digits(m[1]);
        // Five digits are already a full MC: "MC 12345 53 ft" is not MC 1234553 (unless that is your own MC).
        const cut = rx === MC_RE && !own(num) ? m[1].search(/[\u00a0\u2007\u202f]/) : -1;
        if (cut > 4) {
          num = digits(m[1].slice(0, cut));
          digitEnd = end = digitStart + cut;
        }
        MC_MORE_RE.lastIndex = digitEnd;
        const more = MC_MORE_RE.exec(s);
        const whole = more ? num + digits(more[1]) : '';
        const join = num.length < 5 || own(whole);
        if (more && join && /^\d{4,8}$/.test(normMc(whole))) {
          num = whole;
          digitEnd += more[0].length;
          end += more[0].length;
        } else if (rx === MC_SHORT_RE) continue;
        const mc = normMc(num);
        const both = rx === MC_DOT_RE || rx === DOT_MC_RE;
        if (!mc || shouldIgnore(mc) || (!both && isFalseMcNumber(s, digitStart, digitEnd, num))) continue;
        // Four digits only in the plain form: in "got our MC (2024)" it is a year.
        if (mc.length < 5 && /[()*\u2010-\u2015]|^m\./i.test(m[0])) continue;
        // "12 3456 MC" where 123456 is on the ignore list.
        const pre = rx === MC_AFTER_RE && /([0-9]+)\s+$/.exec(s.slice(Math.max(0, digitStart - 12), digitStart));
        if (pre && own(pre[1] + num)) continue;
        if (out.some((o) => end > o.start && m.index < o.end)) continue;
        out.push({ start: m.index, end, digitStart, digitEnd, mc });
      }
    });
    return out.sort((a, b) => a.start - b.start);
  }
  function mcsInText(text) {
    return [...new Set(findMcMatches(text).map((h) => h.mc))];
  }

  // ==== Email addresses ====
  const EMAIL_RE = /[a-z0-9._%+\-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
  const PUBLIC_MAIL = Object.fromEntries(
    Object.entries({
      Gmail: 'gmail.com googlemail.com',
      Yahoo: 'yahoo.com ymail.com rocketmail.com',
      AOL: 'aol.com aim.com',
      Hotmail: 'hotmail.com',
      Outlook: 'outlook.com',
      Live: 'live.com',
      MSN: 'msn.com',
      iCloud: 'icloud.com me.com mac.com',
      Proton: 'protonmail.com proton.me pm.me',
      GMX: 'gmx.com gmx.net gmx.us',
      'Mail.com': 'mail.com email.com usa.com consultant.com post.com engineer.com myself.com',
      Zoho: 'zoho.com zohomail.com',
      Yandex: 'yandex.com ya.ru',
      'Mail.ru': 'mail.ru bk.ru inbox.ru list.ru internet.ru',
      Rambler: 'rambler.ru',
      'Ukr.net': 'ukr.net',
      'I.UA': 'i.ua ua.fm email.ua',
      'Meta.ua': 'meta.ua',
      'ABV.bg': 'abv.bg',
      'WP.pl': 'wp.pl',
      'O2.pl': 'o2.pl',
      Onet: 'onet.pl op.pl',
      Interia: 'interia.pl',
      'Web.de': 'web.de',
      Libero: 'libero.it',
      Rediff: 'rediffmail.com',
      QQ: 'qq.com',
      NetEase: '163.com 126.com',
      Tuta: 'tutanota.com tuta.io tuta.com tutamail.com',
      Fastmail: 'fastmail.com fastmail.fm',
      Hushmail: 'hushmail.com',
      DuckDuckGo: 'duck.com',
      'Inbox.com': 'inbox.com',
      Juno: 'juno.com netzero.net netzero.com',
      EarthLink: 'earthlink.net mindspring.com',
      Comcast: 'comcast.net',
      'AT&T': 'att.net ameritech.net pacbell.net swbell.net prodigy.net',
      SBC: 'sbcglobal.net',
      Verizon: 'verizon.net',
      BellSouth: 'bellsouth.net',
      Cox: 'cox.net',
      Charter: 'charter.net',
      Spectrum: 'rr.com twc.com roadrunner.com spectrum.net',
      CenturyLink: 'centurylink.net embarqmail.com centurytel.net q.com',
      Frontier: 'frontier.com frontiernet.net',
      Windstream: 'windstream.net',
      Optimum: 'optonline.net optimum.net suddenlink.net',
      Mediacom: 'mediacombb.net mchsi.com',
      TDS: 'tds.net',
      'Cable One': 'cableone.net',
      WOW: 'wowway.com',
      HughesNet: 'hughes.net',
      Bell: 'bell.net sympatico.ca',
      Rogers: 'rogers.com',
      Shaw: 'shaw.ca',
      Telus: 'telus.net',
      Videotron: 'videotron.ca'
    }).flatMap(([brand, hosts]) => hosts.split(' ').map((h) => [h, brand]))
  );
  function normEmail(s) {
    const m = lower(s).trim().replace(/^mailto:/, '').split('?')[0].match(EMAIL_RE);
    return m ? m[0] : '';
  }
  const emailDomain = (s) => normEmail(s).split('@').pop();
  // Also a country's own version: yahoo.ca, hotmail.co.uk, live.com.mx.
  const COUNTRY_MAIL = /^(yahoo|hotmail|outlook|live|msn|aol|gmx|yandex)\.[a-z]{2,3}(\.[a-z]{2})?$/;
  const publicMailBrand = (domain) => PUBLIC_MAIL[domain] || PUBLIC_MAIL[domain.split('.').slice(-2).join('.')] || PUBLIC_MAIL[domain.replace(COUNTRY_MAIL, '$1.com')] || '';
  let myAddrMem = '';
  let myAddrMissAt = 0;
  function myGmailAddr() {
    if (myAddrMem) return myAddrMem;
    myAddrMem = normEmail(document.title);
    if (myAddrMem || Date.now() - myAddrMissAt < 10000) return myAddrMem;
    const nodes = document.querySelectorAll('a[aria-label*="Google Account"], a[href*="SignOutOptions"], a[aria-label*="@"], img[aria-label*="@"], [data-identifier]');
    for (const n of nodes) {
      myAddrMem = normEmail(['aria-label', 'data-identifier', 'href'].map((a) => n.getAttribute(a) || '').join(' '));
      if (myAddrMem) return myAddrMem;
    }
    myAddrMissAt = Date.now();
    return '';
  }
  function isSelfOrCoworkerAddr(addr) {
    const e = normEmail(addr);
    const mine = myGmailAddr();
    if (!e || !mine) return false;
    return e === mine || (emailDomain(e) === emailDomain(mine) && !publicMailBrand(emailDomain(e)));
  }
  function isBoardOrSystemAddr(addr) {
    const e = normEmail(addr);
    return (
      !e ||
      /^(no-?reply|noreply|mailer-daemon|notifications?|postedloads|donotreply|do-not-reply)(\+.*)?@/.test(e) ||
      /^(sylectus\.com|dat\.com|truckstop\.com|123loadboard\.com|loadboard\.com|u-?ship\.com|convoy\.com|transfix\.io)$/.test(emailDomain(e))
    );
  }
  const isSkipCarrierAddr = (addr) => isBoardOrSystemAddr(addr) || isSelfOrCoworkerAddr(addr);

  // ==== The email / domain check pill ====
  const sameMailbox = (a, b) => a.replace('@googlemail.com', '@gmail.com') === b.replace('@googlemail.com', '@gmail.com');
  function domainTip(from, status, list) {
    const primary = list.find((e) => e.startsWith('dispatch@')) || list[0];
    const lines = from ? [{ text: from }, { text: status }] : [{ text: 'No carrier email in this message' }];
    if (primary) lines.push({ text: primary, hi: true });
    list.filter((e) => e !== primary).forEach((e) => lines.push({ text: e }));
    return { plain: lines.map((l) => l.text).join('\n'), lines };
  }
  function domainBadge(gmailAddr, hwyEmails) {
    const from = normEmail(gmailAddr);
    const list = uniq((hwyEmails || []).map(normEmail)).filter(Boolean);
    const brand = publicMailBrand(emailDomain(from));
    const domains = list.map(emailDomain);
    const pill = (text, cls, status) => ({ text, cls: 'hwy-mc-' + cls, title: domainTip(from, status, list), fast: true, ...(cls === 'pass' && { check: true }) });
    if (!from) return pill('No carrier email', 'wait');
    if (isSelfOrCoworkerAddr(from)) return pill('Team email', 'wait', 'Team email');
    if (list.some((e) => sameMailbox(e, from))) return pill(brand || 'Domain', 'pass', 'Exact match on Highway');
    if (brand && domains.some((d) => publicMailBrand(d) === brand)) return pill('Unmatched', 'unmatch', 'Not the Highway address');
    if (brand) return pill('Bad email', 'fail', 'Not on Highway');
    if (domains.includes(emailDomain(from))) return pill('Domain', 'pass', 'Domain matches Highway');
    return pill('Domain Mismatch', 'fail', "Domain doesn't match Highway email");
  }
  // Highway's email list is only known once the carrier detail came back. Until then: grey "Domain ?".
  function hwyEmailsKnown(h) {
    if (!h || h.nocache || h.login) return false;
    return !h.id || !!h.emails?.length || hwyParts(h).includes('d');
  }
  function domainBadgeFor(gmailAddr, h) {
    const from = normEmail(gmailAddr);
    if (hwyEmailsKnown(h) || !from || isSelfOrCoworkerAddr(from)) return domainBadge(gmailAddr, h?.emails);
    return {
      text: 'Domain ?',
      cls: 'hwy-mc-wait',
      title: "Waiting for Highway's email list for this carrier (or the lookup failed). The check fills in when it arrives.",
      fast: true
    };
  }

  // ==== Which MCs each sender used in a thread (kept 24 hours) ====
  let addrMcMem = null;
  let addrMcTimer = 0;
  function loadAddrMcMap() {
    addrMcMem = addrMcMem || readObj(ADDR_MC_KEY) || {};
    Object.keys(addrMcMem).forEach((k) => {
      if (!(Date.now() - addrMcMem[k]?.ts <= ADDR_MC_TTL)) delete addrMcMem[k];
    });
    return addrMcMem;
  }
  function saveAddrMcNow() {
    if (!addrMcTimer) return;
    clearTimeout(addrMcTimer);
    addrMcTimer = 0;
    saveObj(ADDR_MC_KEY, addrMcMem || {});
  }
  const addrMcKey = (tid, email) => tid + '\x1e' + email;
  function rememberAddrMc(addr, mcs, tid) {
    const e = normEmail(addr);
    if (!e || !tid || isSkipCarrierAddr(e)) return;
    const good = (list) => uniq(list || []).filter((mc) => mc && !shouldIgnore(mc));
    const map = loadAddrMcMap();
    const key = addrMcKey(tid, e);
    const prev = map[key]?.mcs || [];
    const merged = good(prev.concat(mcs || []));
    if (!good(mcs).length || merged.join() === prev.join()) return;
    map[key] = { mcs: merged, ts: Date.now() };
    addrMcTimer = addrMcTimer || setTimeout(saveAddrMcNow, 700);
  }
  function assignedMcsForAddr(addr, tid) {
    const rec = tid && loadAddrMcMap()[addrMcKey(tid, normEmail(addr))];
    return uniq(rec?.mcs || []).filter((mc) => mc && !shouldIgnore(mc) && !threadCutSnippetMc(mc));
  }
  const THREAD_ID_ATTRS = ['data-legacy-thread-id', 'data-thread-perm-id', 'data-thread-id'];
  const attrThreadId = (n) => THREAD_ID_ATTRS.map((a) => n.getAttribute(a)).find(Boolean)?.replace(/^#/, '') || '';
  function hashThreadId() {
    const hash = location.hash;
    const tagged = hash.match(/(?:thread-f:|thread-a:|th\/)([A-Za-z0-9:_-]+)/i);
    if (tagged) return tagged[1];
    const parts = hash.replace(/^#\/?/, '').split('/').map((p) => (quiet(() => decodeURIComponent(p)) || '').split('?')[0]);
    return parts.reverse().find((p) => p.length >= 8 && (/^FMfc/i.test(p) || /^[0-9a-f]{12,}$/i.test(p) || p.length >= 16)) || '';
  }
  function gmailThreadId(node) {
    const memo = memoTask().tids;
    if (!memo.has(node)) memo.set(node, findGmailThreadId(node));
    return memo.get(node);
  }
  function findGmailThreadId(node) {
    let n = (node?.querySelectorAll && [...node.querySelectorAll(THREAD_SUBJ_SEL)].find(isShown)) || node;
    for (let hops = 0; n && n !== document.body && hops < 20 && !n.matches('tr.zA'); hops++, n = n.parentElement) {
      const marked = n.querySelectorAll('tr.zA').length > 3 ? null : n.querySelector('[data-legacy-thread-id], [data-thread-perm-id], [data-thread-id]');
      const id = attrThreadId(n) || (marked && !marked.closest('tr.zA') && attrThreadId(marked));
      if (id) return id;
    }
    return hashThreadId();
  }

  // ==== Saved results. Highway and Carrier411 results are kept for the day and shared by all tabs. ====
  const caches = {
    hwy: { key: CACHE_KEY, mem: null, dirty: false },
    c411: { key: C411_CACHE_KEY, mem: null, dirty: false }
  };
  let cacheWriteTimer = 0;
  function readCache(which) {
    const c = caches[which];
    if (c.mem) return c.mem;
    c.mem = readObj(c.key) || {};
    // Older versions saved some Carrier411 results under "MC123456": keep the newest under "123456".
    Object.keys(c.mem).forEach((k) => {
      const n = normMc(k);
      if (n === k) return;
      if (n && !(c.mem[n]?.ts > c.mem[k]?.ts)) c.mem[n] = c.mem[k];
      delete c.mem[k];
    });
    return c.mem;
  }
  function touchCache(which) {
    dropStaleCache(readCache(which));
    caches[which].dirty = true;
    cacheWriteTimer = cacheWriteTimer || setTimeout(persistCaches, 800);
  }
  // Another tab may have saved since we read: keep the newest of each carrier.
  function persistCaches() {
    clearTimeout(cacheWriteTimer);
    cacheWriteTimer = 0;
    saveAddrMcNow();
    Object.keys(caches).forEach((which) => {
      const c = caches[which];
      if (!c.dirty) return;
      c.dirty = false;
      const disk = readObj(c.key) || {};
      Object.keys(disk).forEach((k) => {
        const [mine, theirs] = [c.mem[k], disk[k]];
        if (!theirs) return;
        const [first, second] = !mine || (theirs.ts || 0) > (mine.ts || 0) ? [theirs, mine] : [mine, theirs];
        c.mem[k] = which === 'hwy' ? mergeHwyParts(first, second) : first;
      });
      dropStaleCache(c.mem);
      saveObj(c.key, c.mem);
    });
  }
  // Results from before an update are dropped, so a changed lookup starts clean.
  function resetHwyCacheOnUpdate() {
    if (read(CACHE_VER_KEY, '') === SCRIPT_VERSION) return;
    caches.hwy.mem = {};
    save(CACHE_KEY, '{}');
    save(CACHE_VER_KEY, SCRIPT_VERSION);
  }
  function cacheStillGood(hit) {
    if (!hit?.ts) return false;
    return fgGood(hit) ? new Date(hit.ts).toDateString() === new Date().toDateString() : Date.now() - hit.ts < 120000;
  }
  function dropStaleCache(all) {
    const byAge = Object.keys(all).sort((a, b) => (all[b]?.ts || 0) - (all[a]?.ts || 0));
    byAge.filter((k, i) => i >= 80 || !cacheStillGood(all[k])).forEach((k) => delete all[k]);
  }
  function getCached(mc) {
    const hit = readCache('hwy')[mc];
    return cacheStillGood(hit) && fgGood(hit) ? hit : null;
  }

  // ==== Highway: which parts of a carrier are loaded. d = detail, s = safety, c = connection, i = insurance ====
  const HWY_PART_FIELDS = {
    d: ['emails', 'alerts', 'alertTypes', 'phone'],
    s: ['safety', 'safetyParts', 'safetyDate'],
    c: ['connStatus', 'dnu', 'dnuNote', 'connAt', 'dnuBy', 'dnuAt', 'invBy', 'invAt', 'cmpBy', 'cmpAt'],
    i: ['cargoAmt', 'bipdAmt', 'glAmt']
  };
  const hwyParts = (rec) => (typeof rec?.xd === 'string' ? rec.xd.replace('-', '') : '');
  function hwyPartsWanted(hit) {
    return [
      extrasOn('hwy', ['domain', 'alerts']) || !hit?.assessment ? 'd' : '',
      extrasOn('hwy', ['safety']) ? 's' : '',
      extrasOn('hwy', ['connection', 'dnu']) ? 'c' : '',
      extrasOn('hwy', ['cargo', 'bipd', 'gl']) ? 'i' : ''
    ].join('');
  }
  // A connected record saved before the invite details were stored: fetch them once more.
  const connDateMissing = (hit) => !!hit?.id && connKind(hit.connStatus) === 'connected' && (typeof hit.connAt !== 'string' || typeof hit.invAt !== 'string');
  function hwyPartsMissing(hit) {
    const have = hwyParts(hit);
    return [...hwyPartsWanted(hit)].filter((p) => {
      if (p === 'd') return !(have.includes('d') && hit.assessment && typeof hit.phone === 'string');
      if (p === 'c') return !have.includes('c') || (extrasOn('hwy', ['connection']) && connDateMissing(hit));
      return !have.includes(p);
    });
  }
  function cacheNeedsHwyExtras(hit) {
    if (!hit?.id) return false;
    if (!hit.xd || (extrasOn('hwy', ['connection']) && connDateMissing(hit))) return true;
    return [...hwyPartsWanted(hit)].some((p) => !hit.xd.includes(p));
  }
  // A copy of base plus every part that other finished and base did not (same Highway carrier only).
  function mergeHwyParts(base, other) {
    if (!base?.id || base.id !== other?.id) return base;
    const extra = [...hwyParts(other)].filter((p) => !hwyParts(base).includes(p) && HWY_PART_FIELDS[p]);
    if (!extra.length) return base;
    const out = { ...base, xd: hwyParts(base) + extra.join('') };
    extra.forEach((p) => HWY_PART_FIELDS[p].forEach((f) => (out[f] = other[f])));
    return out;
  }
  const HWY_EMPTY = {
    name: null, assessment: null, fleet: null, safety: null, safetyParts: null, safetyDate: null, alerts: null, alertTypes: null,
    cargoAmt: null, bipdAmt: null, glAmt: null, connStatus: null, dnu: false, emails: [], id: null, dot: ''
  };
  const HWY_SAVED = Object.keys(HWY_EMPTY).concat('partialWhy dnuNote connAt dnuBy dnuAt invBy invAt cmpBy cmpAt phone xd vehicles'.split(' '));
  function setCached(mc, data) {
    const all = readCache('hwy');
    const prev = all[mc] || {};
    const rec = { ts: Date.now() };
    HWY_SAVED.forEach((k) => (rec[k] = data[k] === undefined ? HWY_EMPTY[k] : data[k]));
    ['partialWhy', 'vehicles'].forEach((k) => (rec[k] = rec[k] || prev[k]));
    all[mc] = mergeHwyParts(rec, prev);
    touchCache('hwy');
  }
  // Save a carrier, show it everywhere it appears.
  function showHwy(mc, result) {
    setCached(mc, result);
    if (!mcStore[mc]) return;
    mcStore[mc].hwy = result;
    notifyMc(mc);
  }

  // ==== Highway: requests ====
  const HWY_API = 'https://highway.com/monitor/api/v1/';
  const enc = encodeURIComponent;
  const isChallenge = (text) => /Just a moment|challenges\.cloudflare\.com/i.test(text);
  // Surely signed out (as opposed to a random 403).
  function hwyLogoutEvidence(res) {
    const text = String(res.responseText || '').trim();
    if (isChallenge(text)) return false;
    if (res.status === 401 || /\/broker\/login|\/onboarding\/sign-|\/users\/sign_in|\/login/i.test(res.finalUrl || '')) return true;
    return !/^[{[]/.test(text) && /<html|<!doctype/i.test(text) && /password|sign in|log in|broker\/login/i.test(text);
  }
  const hwyRequests = {};
  function gmGet(url, mc) {
    return new Promise((resolve, reject) => {
      let req = null;
      const settle = (fn, arg) => {
        if (mc && hwyRequests[mc]) hwyRequests[mc].delete(req);
        fn(arg);
      };
      const fail = (msg) => () => settle(reject, new Error(msg));
      req = GM_xmlhttpRequest({
        method: 'GET',
        url,
        anonymous: false,
        timeout: 10000,
        headers: { Accept: 'application/json' },
        onload(res) {
          const text = String(res.responseText || '');
          const sure = hwyLogoutEvidence(res);
          const isHtml = /<html|<!doctype/i.test(text);
          const ok = res.status >= 200 && res.status < 300;
          const json = ok && !sure && parseJson(text);
          if (json) return settle(resolve, json.v);
          if (sure || (res.status === 403 && !isChallenge(text)) || (ok && isHtml)) return settle(reject, Object.assign(new Error('login'), { code: 'login', sure }));
          fail(ok ? 'bad json' : 'HTTP ' + res.status)();
        },
        onerror: fail('network'),
        ontimeout: fail('timeout'),
        onabort: fail('abort')
      });
      if (mc && req) (hwyRequests[mc] = hwyRequests[mc] || new Set()).add(req);
    });
  }
  function parseJson(text) {
    try {
      return { v: JSON.parse(text) };
    } catch (e) {
      return null;
    }
  }
  function abortHwy(mc) {
    [...(hwyRequests[mc] || [])].forEach((r) => quiet(() => r.abort()));
    delete hwyRequests[mc];
  }
  function searchUrl(mc, prefix) {
    return API_SEARCH_BASE + (prefix ? '&q%5Bidentifiers_value_non_padded_start%5D=' : '&q%5Bidentifiers_value_eq%5D=') + enc(mc);
  }

  // ==== Highway: reading a carrier record ====
  function jsonWalk(obj, fn, depth = 0) {
    if (!isObj(obj) || depth > 8) return;
    fn(obj);
    (Array.isArray(obj) ? obj.slice(0, 40) : Object.values(obj)).forEach((v) => jsonWalk(v, fn, depth + 1));
  }
  function firstList(src, keys) {
    if (Array.isArray(src)) return src;
    return (isObj(src) && keys.map((k) => src[k]).find(Array.isArray)) || null;
  }
  // MC or DOT numbers from an identifiers list.
  function idsOf(list, types) {
    const hits = (Array.isArray(list) ? list : []).filter((id) => id && types.includes(String(id.is_type || id.type || '').toUpperCase()));
    return uniq(hits.map((id) => (types[0] === 'MC' ? normMc(id.value_non_padded || id.value) : digits(id.value || id.value_non_padded)))).filter(Boolean);
  }
  const mcsFromCarrier = (obj) => uniq([obj?.identifiers, obj?.carrier?.identifiers].flatMap((l) => idsOf(l, ['MC'])));
  function pickDot(obj) {
    let found = idsOf(obj?.identifiers, ['DOT', 'USDOT'])[0] || idsOf(obj?.carrier?.identifiers, ['DOT', 'USDOT'])[0] || '';
    if (!found) jsonWalk(obj, (n) => (found = found || idsOf(n.identifiers, ['DOT', 'USDOT'])[0] || ''));
    return found;
  }
  function pickCarrierByMc(data, mc) {
    return (firstList(data, ['carriers', 'results', 'data', 'items']) || []).find((c) => idsOf(c?.identifiers, ['MC']).includes(mc)) || null;
  }
  // Why Highway says Partial / Fail: the rules that did not pass.
  const HWY_RULE_LABELS = {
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
  const capFirst = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const hwyRuleLabel = (key) => HWY_RULE_LABELS[key] || capFirst(key.replace(/_/g, ' ').trim()) + ' not met';
  function pickPartialReasons(obj) {
    const groups = (obj?.rules_assessment || obj?.carrier?.rules_assessment)?.classifications;
    if (!isObj(groups)) return null;
    const list = Object.values(groups);
    const out = list.flatMap((g) =>
      Object.entries(g?.rules || {})
        .map(([key, rule]) => [key, lower(rule?.result)])
        .filter(([, r]) => r && r !== 'pass')
        .map(([key, r]) => (list.length > 1 && (g.name || g.classification) ? (g.name || g.classification) + ': ' : '') + hwyRuleLabel(key) + (r === 'incomplete' ? ' (incomplete)' : ''))
    );
    return uniq(out).slice(0, 12);
  }
  function pickAssessment(obj) {
    const word = (v) => {
      const r = lower(v).replace(/[\s-]+/g, '_');
      return r === 'fail' ? 'Fail' : r === 'pass' ? 'Pass' : r.includes('partial') ? 'Partial Pass' : r.includes('incomplete') ? 'Incomplete' : null;
    };
    const own = word((obj?.rules_assessment?.summary || obj?.carrier?.rules_assessment?.summary)?.overall_result);
    if (own) return own;
    const raw = JSON.stringify(obj) || '';
    return word(raw.match(/"overall_result"\s*:\s*"([^"]+)"/i)?.[1]) || (/partial[_\s-]*pass/i.test(raw) ? 'Partial Pass' : null);
  }
  function pickFleet(obj) {
    const ep = obj.equipment_portfolio || obj.carrier?.equipment_portfolio || obj.equipment?.summary || obj.equipment;
    const n = ep?.total_observed_power_units;
    if (typeof n === 'number' || /^\d+$/.test(n)) return Number(n);
    const m = JSON.stringify(obj).match(/"total_observed_power_units"\s*:\s*(\d+)/);
    return m ? Number(m[1]) : null;
  }
  const BASIC_MEASURES = {
    unsafe_driving_measure: 'Unsafe Driving',
    hos_compliance_measure: 'HOS',
    vehicle_maintenance_measure: 'Vehicle',
    substance_alcohol_measure: 'Substances',
    controlled_substance_measure: 'Substances',
    driver_fitness_measure: 'Fitness'
  };
  // The newest safety snapshot. Unsafe Driving is the score shown on the pill.
  function pickSafetyDetail(obj) {
    const list = Array.isArray(obj?.sms_basics) ? obj.sms_basics.filter(Boolean) : [];
    const latest = [...list].sort((a, b) => String(b.file_date || '').localeCompare(String(a.file_date || '')))[0];
    const parts = Object.keys(BASIC_MEASURES)
      .filter((k) => isNum(latest?.[k]))
      .map((k) => ({ label: BASIC_MEASURES[k], value: Number(latest[k]) }))
      .filter((p, i, all) => all.findIndex((x) => x.label === p.label) === i);
    if (!parts.length) return null;
    return { value: (parts.find((p) => p.label === 'Unsafe Driving') || parts[0]).value, parts, date: latest.file_date || null };
  }
  function pickAlerts(obj) {
    let count = null;
    const types = [];
    const take = (list, keys) => {
      if (!Array.isArray(list)) return;
      count = list.length;
      list.filter(Boolean).forEach((a) => types.push(String(keys.map((k) => a[k]).find(Boolean) || '')));
    };
    jsonWalk(obj, (node) => {
      take(node.identity_alerts, ['type', 'kind', 'category', 'name', 'title']);
      if (typeof node.open_identity_alerts_count === 'number') count = node.open_identity_alerts_count;
      const sum = node.identity_alerts_summary;
      const c = typeof sum?.open_count === 'number' ? sum.open_count : sum?.count;
      if (typeof c === 'number') count = c;
      if (node.has_identity_alerts === true && count == null) count = 1;
      take(node.published_identity_alerts, ['type', 'is_type', 'kind', 'category', 'name', 'title']);
    });
    if (count == null && /"identity_alerts"/i.test(JSON.stringify(obj))) count = 0;
    return { count, types };
  }
  // First 10-digit US number under a phone key (contact info first).
  function nanp10(v) {
    const d = digits(v == null ? '' : v).replace(/^1(?=\d{10}$)/, '').slice(-10);
    return d.length === 10 ? d : '';
  }
  function pickHwyPhone(obj) {
    let seen = 0;
    const phone = (v) => {
      const d = digits(v).replace(/^1(?=\d{10}$)/, '');
      return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : '';
    };
    const walk = (o, depth) => {
      if (!isObj(o) || depth > 4 || ++seen > 400) return '';
      const all = Object.entries(o);
      const own = all.filter(([k, v]) => !isObj(v) && /phone|telephone/i.test(k) && !/fax|ext|type|verified|country/i.test(k)).map(([, v]) => phone(v)).find(Boolean);
      if (own) return own;
      for (const [k, v] of all) {
        const got = isObj(v) && !/fax/i.test(k) && walk(v, depth + 1);
        if (got) return got;
      }
      return '';
    };
    return walk(obj?.contact_information, 0) || walk(obj, 0);
  }
  function collectHwyEmails(obj) {
    const from = (n) => (typeof n === 'string' ? n : n ? [n.email, n.value].find((x) => typeof x === 'string') ?? (n.email_address ? from(n.email_address) : n.domain || '') : '');
    const ci = obj?.contact_information || {};
    const lists = [[ci.dispatch_contact], ci.email_addresses, obj?.email_addresses, ci.contacts, obj?.contacts, obj?.company_domains];
    return lists.flatMap((l, i) =>
      (Array.isArray(l) ? l : [])
        .map(from)
        .map((v) => (v && !v.includes('@') && i ? 'holder@' + v : v))
        .map((v) => lower(v).trim().replace(/^mailto:/, '').split('?')[0])
        .filter((v) => v.includes('@') && !v.endsWith('@highway.com'))
    );
  }
  const asMoney = (v) => {
    const s = typeof v === 'number' ? String(v) : typeof v === 'string' ? v.replace(/[$,\s]/g, '') : '';
    return /^\d+(\.\d+)?$/.test(s) ? Number(s) : null;
  };
  const POLICY_FIELDS = {
    motor_truck_cargo: ['cargoAmt', 'limit'],
    automobile_liability: ['bipdAmt', 'combined_single_limit', 'limit'],
    commercial_general_liability: ['glAmt', 'general_aggregate', 'each_occurrence', 'limit']
  };
  function applyHwyInsurance(result, data) {
    (firstList(data, ['insurance_policies', 'data']) || []).forEach((p) => {
      const [field, ...limits] = POLICY_FIELDS[p?.is_type || p?.type] || [];
      if (!field || /cancel|inactive|expire/i.test(p.status || '')) return;
      const values = limits.flatMap((t) => (p.insurance_limits || []).filter((l) => l?.is_type === t).map((l) => asMoney(l.value)));
      const n = values.concat(asMoney(p.limit)).find((v) => v != null);
      if (n != null) result[field] = n;
    });
    // Highway answered and lists no such policy.
    Object.entries({ cargo: 'cargoAmt', bipd: 'bipdAmt', gl: 'glAmt' }).forEach(([id, f]) => {
      if (extrasOn('hwy', [id]) && result[f] == null) result[f] = 0;
    });
  }

  // ==== Highway: connection (Connected / Do Not Use) ====
  const normConnStatus = (status) => lower(status).replace(/[\s-]+/g, '_');
  const connKind = (status) => (/^(onboarded|connected)$/.test(normConnStatus(status)) ? 'connected' : 'none');
  const isDnuStatus = (status) => /^do_not_(dispatch|use)$/.test(normConnStatus(status));
  const connRecords = (src) => firstList(src, ['connections', 'data', 'results', 'items', 'records']);
  function connFirst(src) {
    const list = connRecords(src);
    if (list) return list[0] || null;
    return src?.connection || (src?.status && (src.carrier_id || src.issuer_id) ? src : null);
  }
  function connDateOf(c) {
    const v = c?.created_at || c?.connected_at || c?.onboarded_at || c?.receiver?.signed_contract?.signed_at;
    return typeof v === 'string' ? v : '';
  }
  function applyHwyConn(result, src) {
    const list = connRecords(src);
    const conn = connFirst(src);
    if (list && typeof result.connAt !== 'string') result.connAt = '';
    if (list && !list.length && result.connStatus == null) result.connStatus = '';
    if (!conn) return;
    result.connStatus = normConnStatus(conn.status);
    result.dnu = isDnuStatus(result.connStatus) || conn.do_not_dispatch === true || conn.do_not_use === true;
    if (conn.notes) result.dnuNote = String(conn.notes);
    if (conn.last_updated_by?.full_name) result.dnuBy = nameCase(conn.last_updated_by.full_name);
    if (conn.notes_updated_at) result.dnuAt = String(conn.notes_updated_at);
    const at = connDateOf(conn) || (list || []).filter((c) => connKind(c?.status) === 'connected').map(connDateOf).find(Boolean);
    if (at) result.connAt = at;
  }
  // The connections answer is final: a connected carrier without a date gets '' so it is not asked again.
  function applyHwyConns(result, src) {
    applyHwyConn(result, src);
    if (connKind(result.connStatus) === 'connected') result.connAt = result.connAt || '';
  }
  // "4/17/26" in local time, or ''.
  function connDateText(iso) {
    const d = new Date(typeof iso === 'string' && iso ? iso : NaN);
    return isNaN(d) ? '' : d.getMonth() + 1 + '/' + d.getDate() + '/' + String(d.getFullYear()).slice(-2);
  }
  // "PETR LEUS" -> "Petr Leus"; mixed-case names stay as typed.
  function nameCase(n) {
    const s = String(n || '').trim();
    if (s !== s.toLowerCase() && s !== s.toUpperCase()) return s;
    return s.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (m, p, c) => p + c.toUpperCase());
  }
  // "Invited by A B on 4/17/26" / "Completed 4/17/26 by C D"; parts without data are left out.
  const by = (who) => (who ? ' by ' + who : '');
  function connLines(h) {
    if (!h) return [];
    const [iAt, cAt] = [connDateText(h.invAt), connDateText(h.cmpAt)];
    const out = h.invBy || iAt ? ['Invited' + by(h.invBy) + (iAt ? ' on ' + iAt : '')] : [];
    if (h.cmpBy || cAt) out.push('Completed' + (cAt ? ' ' + cAt : '') + by(h.cmpBy));
    else if (out.length) out.push('Not yet completed by carrier');
    return out;
  }
  const connectedTip = (hwy) => connLines(hwy).join('\n') || 'Connected via Highway';
  function dnuTip(h) {
    const at = connDateText(h?.dnuAt);
    return 'DNU' + by(h?.dnuBy) + (at ? ' on ' + at : '') + (h?.dnuNote ? ': ' + h.dnuNote : '');
  }
  // Newest claimed invitation, else the newest one.
  function pickInvite(src) {
    const rank = (a) => (a.status === 'claimed' ? 1e15 : 0) + (Date.parse(a.created_at) || 0);
    return (firstList(src, ['connection_invitations', 'data']) || []).filter(Boolean).sort((a, b) => rank(b) - rank(a))[0];
  }
  // Who invited a connected carrier and who completed it: two more requests.
  async function loadConnMore(result, mc, data) {
    const c = connFirst(data);
    if (!c || connKind(result.connStatus) !== 'connected' || typeof result.invAt === 'string') return;
    const sc = c.receiver?.signed_contract || {};
    let failed = false;
    const get = (path) => gmGet(HWY_API + path, mc).catch(() => void (failed = true));
    const [inv, pk] = await Promise.all([
      c.issuer_id && c.carrier_id && get('connection_invitations?q%5Bissuer_id_eq%5D=' + enc(c.issuer_id) + '&q%5Bcarrier_id_eq%5D=' + enc(c.carrier_id)),
      sc.onboarding_packet_id && get('onboarding_packets/' + enc(sc.onboarding_packet_id))
    ]);
    const invite = pickInvite(inv);
    const who = invite?.invitors?.[0] || {};
    result.invBy = nameCase([who.first_name, who.last_name].join(' '));
    result.cmpAt = pk?.completed_at || sc.signed_at || '';
    result.cmpBy = nameCase(pk?.user_full_name || sc.signer_name);
    if (failed) throw new Error('invite details');
    result.invAt = invite?.created_at || '';
    showHwy(mc, result);
  }

  // ==== Highway: lookups. At most two carriers at a time; a failed one waits before it is tried again. ====
  const inflight = {};
  const hwyExtrasInflight = {};
  const hwyVehiclesInflight = {};
  const failAt = {};
  function noteFail(key, maxMs) {
    failAt[key] = { t: Date.now(), wait: Math.min(failAt[key] ? failAt[key].wait * 2 : 20000, maxMs) };
  }
  const failFresh = (key) => !!failAt[key] && Date.now() - failAt[key].t < failAt[key].wait;
  // Runs at most `max` jobs at once.
  function makeQueue(max) {
    let active = 0;
    const wait = [];
    const next = () => {
      if (active >= max || !wait.length) return;
      active++;
      wait.shift()().finally(() => {
        active--;
        next();
      });
    };
    return (job) =>
      new Promise((resolve, reject) => {
        wait.push(() => job().then(resolve, reject));
        next();
      });
  }
  function applyHwyDetail(result, detail) {
    result.assessment = pickAssessment(detail) || result.assessment;
    result.partialWhy = pickPartialReasons(detail) || result.partialWhy;
    result.fleet = result.fleet ?? pickFleet(detail);
    result.name = cleanCarrierName(result.name) || nameFromCarrierObj(detail) || null;
    result.phone = pickHwyPhone(detail) || result.phone || '';
    result.dot = pickDot(detail) || result.dot;
    applyHwyFacts(result, detail);
  }
  function applyHwyFacts(result, obj) {
    const alerts = pickAlerts(obj);
    if (alerts.count != null) Object.assign(result, { alerts: alerts.count, alertTypes: alerts.types });
    result.emails = uniq((result.emails || []).concat(collectHwyEmails(obj)));
    applyHwyConn(result, obj);
    applyHwySafety(result, obj);
  }
  function applyHwySafety(result, obj) {
    const s = pickSafetyDetail(obj);
    if (s) Object.assign(result, { safety: s.value, safetyParts: s.parts, safetyDate: s.date });
  }
  const HWY_PART_JOBS = {
    d: { url: (id) => HWY_API + 'carriers/' + id, apply: applyHwyDetail },
    s: { url: (id) => HWY_API + 'carriers/' + id + '/safety', apply: applyHwySafety },
    c: { url: (id) => HWY_API + 'connections?q%5Bcarrier_id_eq%5D=' + enc(id) + '&page=1&per_page=5', apply: applyHwyConns, more: loadConnMore },
    i: { url: (id) => HWY_API + 'insurance_policies/active_by_carrier_id?with_cancelled=true&with_active_pending=true&carrier_id=' + enc(id), apply: applyHwyInsurance }
  };
  function loadHwyExtras(mc, id, result) {
    const failKey = 'x' + mc;
    if (!id || failFresh(failKey)) return Promise.resolve(result);
    if (hwyExtrasInflight[mc]) return hwyExtrasInflight[mc];
    const parts = hwyPartsMissing(result);
    let done = hwyPartsWanted(result);
    if (!parts.length) {
      if (!result.xd) {
        result.xd = '-';
        setCached(mc, result);
      }
      return Promise.resolve(result);
    }
    let okParts = '';
    let failed = false;
    const jobs = parts.map(async (p) => {
      const job = HWY_PART_JOBS[p];
      try {
        const data = await gmGet(job.url(id), mc);
        if (data) job.apply(result, data);
        okParts += p;
        showHwy(mc, result);
        if (job.more) await job.more(result, mc, data);
      } catch (e) {
        failed = true;
      }
    });
    return (hwyExtrasInflight[mc] = Promise.all(jobs).then(() => {
      if (failed) noteFail(failKey, 120000);
      else delete failAt[failKey];
      if (failed) done = okParts;
      const before = result.xd;
      const have = uniq([...hwyParts(result), ...done]).join('');
      if (have || !failed) result.xd = have || '-';
      setCached(mc, result);
      delete hwyExtrasInflight[mc];
      const shown = mcStore[mc]?.hwy;
      // "Domain ?" turns into the real check once the detail part is known.
      if (mcStore[mc] && result.xd !== before) {
        if (shown && shown !== result && shown.id === result.id) mcStore[mc].hwy = mergeHwyParts(result, shown);
        else if (!shown || shown.nocache) mcStore[mc].hwy = result;
        notifyMc(mc);
      }
      return result;
    }));
  }
  const alnum = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  function slimVehicle(v) {
    const lcv = v?.latest_carrier_vehicle || v?.current_carrier_vehicle || v?.carrier_vehicle || v || {};
    const val = (x) => (isObj(x) ? x.number || x.value : x);
    const plate = alnum([lcv.license_plate_number, lcv.plate_number, lcv.plate, v?.license_plate_number, v?.plate_number, isObj(lcv.license_plate) && lcv.license_plate].map(val).find(Boolean));
    const vin = alnum(v?.vin || v?.VIN);
    const type = lower(v?.is_type || v?.type || v?.vehicle_type);
    const kind = type.includes('trailer') ? 'trailer' : /power|^truck$|^tractor$/.test(type) ? 'truck' : 'other';
    return plate || vin ? { plate, vin, kind } : null;
  }
  function loadHwyVehicles(mc, id, result) {
    if (!id || !result || Array.isArray(result.vehicles) || result.vehiclesFailed) return Promise.resolve(result);
    const pages = async () => {
      const all = [];
      for (let page = 1; page <= 15; page++) {
        const data = await gmGet(HWY_API + 'carriers/' + enc(id) + '/vehicles?page=' + page + '&per_page=100', mc);
        const list = firstList(data, ['vehicles', 'carrier_vehicles', 'results', 'data', 'items']) || [];
        all.push(...list.map(slimVehicle).filter(Boolean));
        if (list.length < 50) break;
      }
      return all;
    };
    return (hwyVehiclesInflight[mc] =
      hwyVehiclesInflight[mc] ||
      pages()
        .then(
          (list) => {
            result.vehicles = list;
            showHwy(mc, result);
          },
          (err) => {
            if (err.sure) setSession('hwy', false);
            result.vehiclesFailed = true;
          }
        )
        .then(() => {
          delete hwyVehiclesInflight[mc];
          return result;
        }));
  }
  async function fetchHwy(mc) {
    try {
      const best = pickCarrierByMc(await gmGet(searchUrl(mc), mc), mc) || pickCarrierByMc(await gmGet(searchUrl(mc, true), mc), mc);
      setSession('hwy', true);
      if (!best) {
        const miss = { ...HWY_EMPTY, emails: [], assessment: 'No MC match', connStatus: '' };
        setCached(mc, miss);
        return miss;
      }
      const phone = pickHwyPhone(best);
      const result = {
        ...HWY_EMPTY,
        name: nameFromCarrierObj(best) || null,
        assessment: pickAssessment(best),
        partialWhy: pickPartialReasons(best) || undefined,
        fleet: pickFleet(best),
        emails: [],
        id: best.id || null,
        dot: pickDot(best),
        mcList: mcsFromCarrier(best),
        ...(phone && { phone })
      };
      applyHwyFacts(result, best);
      Object.assign(result, { safetyParts: null, safetyDate: null });
      loadHwyExtras(mc, best.id, result);
      showHwy(mc, result);
      return result;
    } catch (err) {
      if (err.sure) setSession('hwy', false);
      return hwyFailResult(err.code === 'login');
    }
  }
  function hwyFailResult(login) {
    return { ...HWY_EMPTY, emails: [], assessment: login ? 'Sign in' : 'Lookup failed', login, nocache: true };
  }
  const hwyQueue = makeQueue(2);
  function lookupMc(mc, force) {
    if (force) {
      abortHwy(mc);
      delete hwyVehiclesInflight[mc];
    } else {
      const cached = getCached(mc);
      if (cached && cacheNeedsHwyExtras(cached)) loadHwyExtras(mc, cached.id, cached);
      if (cached) return Promise.resolve(cached);
      if (inflight[mc]) return inflight[mc];
      if (session.hwy === false) return Promise.resolve(hwyFailResult(true));
      if (failFresh('h' + mc)) return Promise.resolve(hwyFailResult(false));
    }
    const mine = hwyQueue(() => fetchHwy(mc)).then((r) => {
      if (inflight[mc] === mine) delete inflight[mc];
      if (r.nocache && !r.login) noteFail('h' + mc, 120000);
      else if (!r.nocache) delete failAt['h' + mc];
      return r;
    });
    return (inflight[mc] = mine);
  }
  // Highway's site changes pages without reloading (signing in included), so watch the address.
  function startHwyPageHint() {
    let last = '';
    const check = (force) => {
      if (document.hidden || (force !== true && location.href === last)) return;
      last = location.href;
      probeHwySession();
    };
    check(true);
    setInterval(check, 2500);
    window.addEventListener('pageshow', () => check(true));
    document.addEventListener('visibilitychange', () => check(true));
  }

  // ==== Carrier411: reading a company page. The site has no API, so these patterns follow its HTML. ====
  function stripHtml(html) {
    return String(html || '')
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, '\n')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&#(\d{2,5});/g, (m, n) => String.fromCodePoint(n))
      .replace(/&quot;/gi, '"')
      .replace(/&amp;/gi, '&');
  }
  const grab = (text, re) => squash(text.match(re)?.[1]);
  function parseDollarLine(s) {
    const money = s.match(/\$[\s]*([\d,]+(?:\.\d+)?)/);
    const plain = !money && s.match(/\b(\d{1,3}(?:,\d{3}){1,3})\b/);
    const n = Number((money || plain || [])[1]?.replace(/,/g, '') ?? NaN);
    return isFinite(n) && (money || n >= 5000) ? n : null;
  }
  // Cargo and auto (BIPD) insurance amounts.
  function parseC411Coverage(plain) {
    const out = { cargoAmt: null, bipdAmt: null };
    let start = plain.search(/Insurance Status/i);
    if (start < 0) start = plain.search(/\bBIPD\s*(\/Primary)?\b/i);
    if (start < 0) return out;
    let slice = plain.slice(start, start + 4000);
    const cut = slice.search(/\n\s*(Inspections|Crashes|Census Data|SMS BASIC|Reported Items)\b/i);
    if (cut > 80) slice = slice.slice(0, cut);
    const pending = [];
    const loose = [];
    slice.split(/\n+/).map(squash).filter(Boolean).forEach((line) => {
      const dol = parseDollarLine(line);
      if (dol == null && /FILED|REQUIRED|CARGOREQ|BIPDREQ/i.test(line)) return;
      const kind = /\bBIPD\b/i.test(line) ? 'bipdAmt' : /\bCARGO\b/i.test(line) && !/claim|guard/i.test(line) ? 'cargoAmt' : '';
      if (kind && dol != null) out[kind] = dol;
      else if (kind) pending.push(kind);
      else if (dol != null) loose.push(dol);
    });
    // Labels first, amounts later: match them up in order.
    pending.forEach((kind) => {
      if (out[kind] == null && loose.length) out[kind] = loose.shift();
    });
    if (out.bipdAmt == null && /BIPD[\s\S]{0,100}\bNONE\b/i.test(slice)) out.bipdAmt = 0;
    if (out.cargoAmt == null && /CARGO[\s\S]{0,100}\bNONE\b/i.test(slice)) out.cargoAmt = 0;
    return out;
  }
  // FreightGuard reports: { date, type }
  function prettyFgReason(s) {
    const t = lower(squash(s));
    return capFirst(/unethical or deceptive business practices/.test(t) ? 'unethical or deceptive business practices' : t);
  }
  // "REPORTED ITEMS", every reason of all reports together, then the reports, newest first: "1.  AUG 8, 2024  866 DAYS".
  function c411Reports(plain) {
    const at = plain.search(/\bReported Items\b/i);
    const rest = at < 0 ? '' : plain.slice(at + 14);
    const end = rest.search(/Carrier Qualification|BASIC PERCENTILE|Insurance Status/i);
    const lines = rest.slice(0, end > 40 ? end : 4000).split(/\n+/).map(squash);
    const dateIn = (l) => (l.match(new RegExp(MONTH_DATE, 'i')) || []).find(readDate);
    const dates = lines.map(dateIn).filter(Boolean);
    const label = /^(?:ddid|submit|report age)|view report|freightguard reports?$|days$|^\S{20,}$/i;
    const reasons = uniq(lines.filter((l) => /^[a-z][a-z0-9 /,&'-]{3,70}$/i.test(l) && !label.test(l) && !dateIn(l)).map(prettyFgReason));
    const count = Number(grab(plain, /(\d+)\s+FreightGuard Reports?\s+(?:was|were) submitted/i)) || dates.length || (at < 0 ? 0 : 1);
    return {
      hasFg: count > 0,
      count,
      date: dates[0] || null,
      dates: dates.slice(0, 3),
      reasons,
      dbReport: DB_WORDS.test(reasons.join('. ')) || /DOUBLE\s+BROKERING\s+REPORTED/i.test(plain),
      dbCount: Number(grab(plain, /detected\s+(\d+)\s+FreightGuard Reports?\s+for double brokering/i)) || 0
    };
  }
  // ---- A broker can describe double brokering under another reason, so read the newest three comments for the words.
  // Only the broker's side, not the carrier's answer, and not "was not double brokered".
  const DB_WORDS = /\b(?:doubled?|dbl|triple|quadruple)[\s-]*brok(?!en)\w*|\b(?:re|co)[\s-]?broker(?:ed|ing|s)\b|\brebroker\b|(?<!\b(?:we|i)\s)\bbrokered\s+(?:out|our)\b|\bbrokers freight without\b/i;
  const DB_DENIED = /\b(?:not|never|no|without|cannot|(?:do|does|did|was|is|has|have|would|ca)n['\u2019]?t)\s+(?:(?:been|be|a|any|to)\s+)?(?:double|triple|re|co)[\s-]?brok\w*\b(?!\s+(?:policy|clause|rule|agreement))/gi;
  function dbSentence(comment) {
    const s = squash(comment).split(/(?<=[.!?])\s+/).find((x) => DB_WORDS.test(x.replace(DB_DENIED, '')));
    if (!s) return '';
    const from = s.length > 200 ? Math.max(0, s.search(DB_WORDS) - 90) : 0;
    return (from ? '\u2026' : '') + capFirst(lower(s.slice(from, from + 200))) + (s.length > from + 200 ? '\u2026' : '');
  }
  async function readBrokerComments(html) {
    const links = uniq([...html.matchAll(/viewratingpop\.cfm\?[^'"<>\s]+/gi)].map((m) => m[0].replace(/&amp;/g, '&'))).filter((u) => !/response/i.test(u));
    for (const u of links.slice(0, 3)) {
      const plain = squash(stripHtml(await gmGetHtml(C411_URL.replace(/[^/]*$/, u))));
      const text = dbSentence(grab(plain, /REPORTED COMMENTS(.*?)(?:RESPONSE FROM REPORTED COMPANY|$)/i));
      if (text) return { text, date: grab(plain, new RegExp('SUBMITTED (' + MONTH_DATE + ')', 'i')) };
    }
    return '';
  }
  // "View Authority Update History": every FMCSA update since 2005 with the status of each authority on that day.
  // Finds since when the carrier has had common or contract authority without a break.
  async function readAuthHistory(html) {
    const link = html.match(/namechange\.cfm\?[^'"<>\s)]+/i);
    if (!link) return {};
    const page = stripHtml(await gmGetHtml(C411_URL.replace(/[^/]*$/, link[0].replace(/&amp;/g, '&'))));
    const text = page.split(/\n+/).map(squash).filter(Boolean).join('\n');
    const rows = text.split(new RegExp('^(?=\\d+\\.\\s+' + MONTH_DATE + '$)', 'im')).slice(1).map((p) => ({
      date: grab(p, new RegExp('(' + MONTH_DATE + ')', 'i')),
      kind: grab(p, /^(COMMON|CONTRACT)\nACTIVE$/im).toLowerCase()
    }));
    const off = rows.findLastIndex((x) => !x.kind);
    const run = rows.slice(off + 1);
    if (!run.length) return {};
    let gap = off;
    while (gap > 0 && !rows[gap - 1].kind) gap--;
    return { since: run[0].date, moved: run.find((x) => x.kind !== run[0].kind)?.date || '', gap: gap > 0 ? rows[gap].date : '' };
  }
  function useAuthHistory(fg) {
    const h = fg.authHist;
    const months = h.since ? monthsSinceDate(parseAuthDate(h.since)) : null;
    if (!isNum(months) || months < fg.authMonths) return;
    if (fg.effectiveMonths === fg.authMonths) fg.effectiveMonths = months;
    Object.assign(fg, { authMonths: months, authSince: h.since });
  }
  function dbReportTip(fg) {
    if (!fg.dbReport) return 'Only in a broker\'s comment (FreightGuard ' + compactFgDate(fg.dbNote.date) + '):\n\u201c' + fg.dbNote.text + '\u201d';
    const n = fg.dbCount;
    return 'Carrier411: ' + (n && fg.count > n ? n + ' of ' + fg.count + ' FreightGuard reports are' : n > 1 ? n + ' FreightGuard reports' : 'FreightGuard report') + ' for double brokering';
  }
  function fgTipText(fg) {
    const dates = (fg.dates || []).map(compactFgDate);
    const head = dates.length && fg.count <= dates.length ? 'FreightGuard ' + dates.join(', ') : plural(fg.count || 1, 'FreightGuard report') + (dates.length ? ', newest ' + dates[0] : '');
    const reasons = fg.reasons || [];
    return [head, ...reasons.slice(0, 8), reasons.length > 8 && '+' + (reasons.length - 8) + ' more'].filter(Boolean).join('\n');
  }
  // ---- Authority: "COMMON MAINTAINED: 6 YEARS 2 MONTHS", active since, DOT start, renames
  function c411MaintMonths(text) {
    const s = squash(text);
    const y = s.match(/(\d+(?:\.\d+)?)\s*YEARS?/i);
    const m = s.match(/(\d+(?:\.\d+)?)\s*MONTHS?/i);
    if (/^n\/?a\b/i.test(s) || (!y && !m)) return null;
    return (y ? Number(y[1]) : 0) * 12 + (m ? Number(m[1]) : 0);
  }
  function c411Tables(html) {
    const all = (re) => [...html.matchAll(re)].map((m) => m[1]);
    const auth = all(/<table\b[^>]*class\s*=\s*["'][^"']*\binsauth\b[^"']*["'][^>]*>([\s\S]*?)<\/table>/gi);
    const tables = auth.length ? auth : all(/<table\b[^>]*>([\s\S]*?)<\/table>/gi);
    const cells = (tr) => [...tr.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) => squash(stripHtml(m[1])));
    return tables.map((t) => [...t.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) => cells(m[1])).filter((r) => r.length));
  }
  const notNa = (s) => (/^n\/?a\b/i.test(s || '') ? '' : s || '');
  // First cell that matches, reading rows from the given one down.
  function findCell(rows, test, from = 0) {
    for (let r = from; r < rows.length; r++) {
      const c = rows[r].findIndex((cell, i) => test(cell, i, r));
      if (c >= 0) return { r, c };
    }
    return null;
  }
  const AUTH_DATE = '(?:' + MONTHS.concat(MONTHS.map((m) => m.slice(0, 3))).join('|') + ')[A-Z]*\\.?\\s+\\d{1,2},?\\s+\\d{4}';
  const NUM_DATE = '\\d{1,2}[\\/\\-]\\d{1,2}[\\/\\-]\\d{2,4}';
  // "Active since" date for one kind of authority: in the cell itself, or in the cell below.
  function c411ActiveSince(rows, kind) {
    const named = new RegExp('\\b' + kind + '\\s+ACTIVE\\s+SINCE\\b', 'i');
    const word = new RegExp('\\b' + kind + '\\b', 'i');
    const date = new RegExp('(' + AUTH_DATE + '|' + NUM_DATE + ')', 'i');
    let found = '';
    findCell(rows, (cell, c, r) => {
      const generic = /\bACTIVE\s+SINCE\b/i.test(cell) && !/\b(?:COMMON|CONTRACT|BROKER)\s+ACTIVE\s+SINCE\b/i.test(cell);
      if (!named.test(cell) && !(generic && rows.slice(0, r).some((row) => word.test(row[c] || '')))) return false;
      found = grab(cell, date) || grab(notNa(rows[r + 1]?.[c]), date);
      return !!found;
    });
    return found;
  }
  const longerKept = (a, b) => (a && b ? (a.months >= b.months ? a : b) : a || b || null);
  // The "Authority Status" table: COMMON | ACTIVE | NO (application pending) | NO (pending revocation)
  function c411AuthStatus(tables) {
    const rows = (tables.find((t) => /AUTHORITY STATUS/i.test(t[0])) || []).filter((row) => /^(COMMON|CONTRACT)$/i.test(row[0]) && row[1]);
    const on = rows.filter((row) => /^ACTIVE$/i.test(row[1]));
    return { authority: on.length ? 'active' : rows.length ? 'inactive' : null, revoking: on.some((row) => /^YES/i.test(row[3])) };
  }
  function c411Maintained(tables, plain) {
    const fromTable = (rows, kind) => {
      const re = new RegExp('\\b' + kind + '\\s+MAINTAINED\\b', 'i');
      const at = findCell(rows, (cell) => re.test(cell));
      if (!at || !rows[at.r + 1]) return null;
      const s = findCell(rows, (cell, c, r) => c === at.c && /ACTIVE\s+SINCE/i.test(cell) && !!rows[r + 1], at.r + 1);
      const since = s ? notNa(rows[s.r + 1][at.c]) : '';
      const day = parseAuthDate(since);
      // Under a month there are no "MONTHS" to read: count from the date.
      const months = c411MaintMonths(rows[at.r + 1][at.c]) ?? (day && Math.floor(monthsSinceDate(day)));
      return months == null ? null : { kind: kind.toLowerCase(), months, since };
    };
    const pick = tables.map((rows) => longerKept(fromTable(rows, 'COMMON'), fromTable(rows, 'CONTRACT'))).find(Boolean);
    if (pick) {
      pick.since = pick.since || tables.map((rows) => c411ActiveSince(rows, pick.kind)).find(Boolean) || '';
      return pick;
    }
    const fromText = (kind) => {
      const hit = plain.match(new RegExp(kind + '\\s+MAINTAINED\\s*[:\\-]?\\s*([\\s\\S]{0,48})', 'i'));
      const months = hit ? c411MaintMonths(hit[1]) : null;
      if (months == null) return null;
      return { kind: kind.toLowerCase(), months, since: grab(plain.slice(hit.index, hit.index + 160), new RegExp('ACTIVE\\s+SINCE\\s*[:\\-]?\\s*(' + MONTH_DATE + '|' + NUM_DATE + ')', 'i')) };
    };
    return longerKept(fromText('COMMON'), fromText('CONTRACT'));
  }
  function c411MaintSinceFallback(html, plain, kept) {
    if (!kept || kept.since) return kept;
    const paren = /MAINTAINED[\s\S]{0,80}?\d+\s+YEARS?(?:\s+\d+\s+MONTHS?)?\s*\(([A-Za-z]+\s+\d{1,2},\s+\d{4})\)/i;
    kept.since = grab(html, paren) || grab(plain, paren) || grab(html, new RegExp(kept.kind + '\\s+ACTIVE\\s+SINCE[\\s\\S]{0,240}?(' + AUTH_DATE + ')', 'i'));
    return kept;
  }
  // ---- Contact change history: one snapshot per change (name, DBA, address, phone)
  function c411LooksLikeAddressLine(s) {
    if (/^(PHONE|FAX|NO FAX|STREET VIEW)\b/i.test(s)) return false;
    return /^\d|^P\.?\s*O\.?\s*BOX\b/i.test(s) || /,\s*[A-Z]{2}\s+\d{5}(?:-\d{4})?\b/.test(s);
  }
  function c411SnapLines(tdHtml) {
    const lines = tdHtml
      .split(/<br\s*\/?>/i)
      .map((p) => squash(stripHtml(p)))
      .filter((t) => t && !/^STREET VIEW$|^(BUSINESS|MAIL)\s+ADDRESS$/i.test(t));
    if (!lines.length) return null;
    // Line 1 is the legal name. Line 2 is a DBA when it says DBA, or when it is not a street.
    const hasDba = !!lines[1] && (/^DBA\b/i.test(lines[1]) || !c411LooksLikeAddressLine(lines[1]));
    const rest = lines.slice(hasDba ? 2 : 1);
    const phones = rest.filter((l) => /^PHONE\b/i.test(l));
    return {
      name: lines[0],
      dba: hasDba ? lines[1].replace(/^DBA\b\s*[:\-]?\s*/i, '') : '',
      address: rest.filter((l) => !/^(PHONE|FAX|NO FAX|STREET VIEW|DBA)\b/i.test(l)).join(', '),
      phone: phones.length ? phones.pop().replace(/^PHONE\s*/i, '') : ''
    };
  }
  function c411ContactSnaps(html) {
    const mark = html.match(/<a\b[^>]*\bname=["']?contactchangealert["']?[^>]*>/i) || html.match(/<h2[^>]*>\s*FMCSA Authority Data Contact Change History\s*<\/h2>/i);
    if (!mark) return [];
    const body = html.slice(mark.index + mark[0].length, mark.index + 60000);
    const end = body.search(/<a\b[^>]*\bname=/i);
    const slice = end >= 0 ? body.slice(0, end) : body;
    const heads = [...slice.matchAll(/<strong[^>]*>\s*(\d+)\.\s*([A-Za-z]{3,9}\.?\s+\d{1,2},?\s+\d{4})\s*<\/strong>/gi)];
    const snaps = heads.map((h, i) => {
      let block = slice.slice(h.index + h[0].length, heads[i + 1]?.index);
      block = block.slice(Math.max(0, block.search(/<strong[^>]*>\s*BUSINESS\s+ADDRESS\s*<\/strong>/i)));
      const rowEnd = block.search(/<\/tr>/i);
      const TOP_CELL = /<td\b[^>]*\bvalign\s*=\s*["']?top["']?[^>]*>([\s\S]*?)<\/td>/gi;
      const row = block.slice(rowEnd < 0 ? 0 : rowEnd + 5).split(/<\/tr>/i).find((tr) => tr.search(TOP_CELL) >= 0);
      const [main, mail] = [...(row || '').matchAll(TOP_CELL)].map((m) => m[1]);
      const snap = main && c411SnapLines(main);
      return snap && { date: squash(h[2]), mail: squash(stripHtml(mail || '')).replace(/\s*STREET VIEW$/i, ''), ...snap };
    });
    return snaps.filter(Boolean).sort((a, b) => (parseAuthDate(a.date) || 0) - (parseAuthDate(b.date) || 0));
  }
  const CONTACT_PARTS = { name: 'name', address: 'address', mail: 'mailing address', phone: 'phone' };
  function c411ContactDiff(snaps) {
    const out = { nameChange: null, addrChanges: 0, phoneChanges: 0, firstRecord: snaps[0]?.date || '', lastChange: '' };
    const changed = [];
    const same = (a, b) => lower(squash(a)) === lower(squash(b));
    snaps.slice(1).forEach((cur, i) => {
      const prev = snaps[i];
      if (prev.name && cur.name && !same(prev.name, cur.name)) {
        out.nameChange = { date: cur.date, fromName: prev.dba || prev.name, toName: cur.dba || cur.name, monthsAgo: monthsSinceDate(parseAuthDate(cur.date)) };
      }
      if (!same(prev.address, cur.address)) out.addrChanges++;
      if (!same(prev.phone, cur.phone)) out.phoneChanges++;
      if (monthsSinceDate(parseAuthDate(cur.date)) > 3.1) return;
      changed.push(...Object.keys(CONTACT_PARTS).filter((k) => !same(prev[k], cur[k])).map((k) => CONTACT_PARTS[k]));
      out.lastChange = capFirst(uniq(changed).join(' and ') || 'contact info') + ' changed ' + authDateShort(cur.date);
    });
    return out;
  }
  function c411MainPhone(html) {
    const i = html.search(/BUSINESS\s+ADDRESS/i);
    const slice = i < 0 ? '' : html.slice(i, i + 1400);
    const raw = grab(slice, /<strong[^>]*>\s*PHONE\s*<\/strong>\s*([^<\n]+)/i) || grab(stripHtml(slice), /PHONE\s*(\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4})/i);
    return nanp10(raw) ? { c411Phone: raw, c411Phone10: nanp10(raw) } : { c411Phone: '', c411Phone10: '' };
  }
  function c411AuthAge(html, plain, kept) {
    const startRe = new RegExp('STARTED\\s+(' + MONTH_DATE + ')', 'i');
    const startedDate = grab(html, startRe) || grab(plain, startRe);
    const startedMonths = monthsSinceDate(parseAuthDate(startedDate));
    const diff = c411ContactDiff(c411ContactSnaps(html));
    const nameMonths = diff.nameChange ? diff.nameChange.monthsAgo : null;
    const recent90dChange = !/NO RECENT CONTACT CHANGES/i.test(plain) && /RECENT CONTACT CHANGES/i.test(plain);
    // The pill's age is DOT start or the latest rename. Maintained months are only a fallback.
    const life = [startedMonths, nameMonths].filter((m) => m != null);
    return {
      startedDate,
      startedMonths,
      ...diff,
      recent90dChange,
      effectiveMonths: life.length ? Math.min(...life) : kept ? kept.months : null
    };
  }
  const C411_LOGGED_OUT_MARK = '<!--ss-c411-logged-out-->';
  const toCount = (text, re) => (re.test(text) ? Number(digits(grab(text, re))) : null);
  function parseC411Page(html) {
    html = String(html || '');
    const plain = stripHtml(html);
    const password = /type=["']password["']/i.test(html);
    const outText = password || /unauthorized=1/i.test(html) || /please log in/i.test(plain);
    if (html.startsWith(C411_LOGGED_OUT_MARK) || (outText && !/USDOT\s+\d+/i.test(plain))) return { ok: false, login: true, hasFg: false };

    const tables = c411Tables(html);
    const kept = c411MaintSinceFallback(html, plain, c411Maintained(tables, plain));
    const RATING = '(SATISFACTORY|CONDITIONAL|UNSATISFACTORY|NONE|NOT RATED)';
    return {
      ok: true,
      login: false,
      ...c411Reports(plain),
      ...c411AuthStatus(tables),
      authMonths: kept ? kept.months : null,
      authKind: kept ? kept.kind : '',
      authSince: kept ? kept.since : '',
      ...c411AuthAge(html, plain, kept),
      ...c411MainPhone(html),
      ...parseC411Coverage(plain),
      rating:
        grab(plain, new RegExp('Safety Rating[:\\s]*\\n+\\s*' + RATING, 'i')) ||
        grab(html, new RegExp('Safety Rating[\\s\\S]{0,180}?' + RATING, 'i')) ||
        grab(plain, /CURRENT CARRIER SAFETY RATING[:\s]*(SATISFACTORY|CONDITIONAL|UNSATISFACTORY)/i) ||
        null,
      name: pickC411Name(html, plain) || null,
      related: /RELATED COMPANIES DETECTED/i.test(plain),
      loss: /UNJUSTIFIED LOSS OF FREIGHT/i.test(plain),
      dbRisk: /DOUBLE\s+BROKERING\s+RISK/i.test(plain),
      // The two lines at the top: "8 TRUCKS REPORTED", "5 INSPECTIONS" (24 months).
      trucks: toCount(plain, /([\d,]+)\s+TRUCKS?\s+REPORTED\b/i),
      inspections: toCount(plain, /TRUCKS?\s+REPORTED\s+([\d,]+)\s+INSPECTIONS?\b/i),
      unknown: /No companies match your search/i.test(plain),
      dot: grab(plain, /USDOT\s+(\d+)/i)
    };
  }
  const isC411Challenge = (html) => isChallenge(String(html || ''));
  const c411LooksSignedIn = (html) => /USDOT\s+\d+|sign out|log out|my carriers/i.test(html);

  // ==== Carrier411: saved results ====
  const C411_EMPTY = {
    ok: false, hasFg: false, date: null, dates: [], reasons: [], count: 0, dbReport: false, dbCount: 0, dbNote: null, dbRisk: false, authHist: null, retryAt: 0,
    trucks: null, inspections: null, unknown: false, cargoAmt: null, bipdAmt: null, rating: null, authority: null, revoking: false,
    authMonths: null, authKind: '', authSince: '', startedDate: '', startedMonths: null, nameChange: null, addrChanges: 0,
    phoneChanges: 0, recent90dChange: false, effectiveMonths: null, firstRecord: '', lastChange: '', c411Phone: '', c411Phone10: '',
    name: null, related: false, loss: false, login: false, error: false
  };
  const needsComments = (fg) => fg.hasFg && !fg.dbReport && extrasOn('c411', ['dbReport']);
  // Carrier411 counts from the last switch between contract and common. Only worth a look when the MC is much older than that.
  const needsHistory = (fg) =>
    fg.authority === 'active' && !fg.authHist && fg.authMonths < 24 && monthsSinceDate(parseAuthDate(fg.firstRecord)) - fg.authMonths >= 12 && extrasOn('c411', ['authAge']);
  function getC411Cached(mc) {
    const hit = readCache('c411')[normMc(mc)];
    if (!cacheStillGood(hit) || !fgGood(hit)) return null;
    // Saved before these fields existed: look it up again.
    if (hit.ok && (!('authHist' in hit) || (hit.retryAt && hit.retryAt < Date.now()))) return null;
    // Not read, because the chip was off.
    if ((hit.dbNote === null && needsComments(hit)) || needsHistory(hit)) return null;
    return extrasOn('c411', ['rating']) && hit.extras !== 2 ? null : hit;
  }
  // A failure never replaces today's good result, and an older answer never replaces a newer one.
  function setC411Cached(mc, data, startedAt) {
    const all = readCache('c411');
    const prev = all[mc];
    const prevGood = prev?.ok && fgGood(prev) && cacheStillGood(prev);
    if (!mc || (!data.ok && (prevGood || fgGood(data))) || (data.ok && prevGood && startedAt && prev.ts > startedAt)) return;
    all[mc] = { extras: 2, ts: Date.now() };
    Object.keys(C411_EMPTY).forEach((k) => (all[mc][k] = data[k] ?? C411_EMPTY[k]));
    touchCache('c411');
  }
  function dropC411LoginCache() {
    const all = readCache('c411');
    const bad = Object.keys(all).filter((mc) => !fgGood(all[mc]));
    bad.forEach((mc) => delete all[mc]);
    if (bad.length) touchCache('c411');
  }

  // ==== Carrier411: requests ====
  function gmGetHtml(url) {
    return new Promise((resolve, reject) => {
      const fail = (msg) => () => reject(new Error(msg));
      GM_xmlhttpRequest({
        method: 'GET',
        url,
        anonymous: false,
        timeout: 15000,
        // cf_clearance is stored only for the carrier411.com site partition. Without this Cloudflare returns 403.
        cookiePartition: { topLevelSite: 'https://carrier411.com' },
        headers: { Accept: 'text/html' },
        onload(res) {
          const html = String(res.responseText || '');
          const at = String(res.finalUrl || '');
          // Signed-out members get bounced off /manager/ pages to the public site.
          const bounced = /carrier411\.com/i.test(at) && !/\/manager\//i.test(at) && !/USDOT\s+\d+/i.test(html);
          const out = !isC411Challenge(html) && (/unauthorized=1|login|signin|sign_in/i.test(at) || bounced || res.status === 401);
          if (out) return resolve(C411_LOGGED_OUT_MARK + html);
          const ok = res.status >= 200 && res.status < 300;
          if (ok || (res.status !== 429 && !isC411Challenge(html) && parseC411Page(html).login)) return resolve(html);
          fail(res.status === 429 ? '429' : 'HTTP ' + res.status)();
        },
        onerror: fail('network'),
        ontimeout: fail('timeout'),
        onabort: fail('abort')
      });
    });
  }
  // Shared by all tabs. A Cloudflare "Just a moment" (HTTP 403) or a 429 pauses Carrier411 lookups everywhere:
  // 30 s, then 1, 2, 4, 5 min if it keeps happening. For 90 s after a pause only a sign-in probe is sent; when
  // Carrier411 answers with a real page again, everything resumes.
  const C411_BACKOFF_KEY = 'ss_c411_backoff';
  const c411Block = () => readObj(C411_BACKOFF_KEY) || {};
  const c411IsBlock = (err) => /^(429|HTTP 403)$/.test(err.message);
  const c411BackedOff = () => Date.now() < (c411Block().until || 0);
  const c411Cooling = () => !!c411Block().until && Date.now() < c411Block().until + 90000;
  function noteC411Blocked() {
    const o = c411Block();
    const now = Date.now();
    if (c411BackedOff()) return;
    const n = o.n && now - (o.at || 0) < 15 * 60000 ? Math.min(o.n + 1, 5) : 1;
    saveObj(C411_BACKOFF_KEY, { until: now + Math.min(30000 * 2 ** (n - 1), 300000), n, at: now });
  }
  function c411Answered() {
    setSession('c411', true);
    const o = c411Block();
    if (!o.until && !o.n) return;
    saveObj(C411_BACKOFF_KEY, { until: 0, n: 0, at: Date.now() });
    setTimeout(refreshOpenC411AfterLogin, 0);
  }
  let c411BackoffTimer = 0;
  function retryAfterC411Backoff(delay) {
    if (c411BackoffTimer) return;
    const wait = delay || Math.max(1000, (c411Block().until || Date.now() + 30000) - Date.now());
    c411BackoffTimer = setTimeout(() => {
      c411BackoffTimer = 0;
      if (isPaused() || session.c411 === false) return;
      if (c411BackedOff()) return retryAfterC411Backoff();
      if (c411Cooling() && !document.hidden) {
        probeC411Session();
        return retryAfterC411Backoff(95000);
      }
      refreshOpenC411AfterLogin();
    }, wait + Math.random() * 1500);
  }

  // ==== Carrier411: lookups. One tab asks for a carrier; other tabs that need it wait for that answer. ====
  const c411Inflight = {};
  const c411Clicked = {};
  const c411Fail = (more) => ({ ok: false, hasFg: false, error: true, ...more });
  const C411_LOGIN = { ok: false, hasFg: false, login: true };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const c411OwnerId = 'o' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  let c411Wakers = [];
  const wakeC411Waiters = () => c411Wakers.splice(0).forEach((fn) => fn());
  // A claim is refreshed every 5 s and counts as dead after 20 s.
  const claimLive = (c) => !!c && Date.now() - c.t >= 0 && Date.now() - c.t < 20000;
  function otherClaim(mc) {
    const c = (readObj(C411_CLAIM_KEY) || {})[mc];
    return claimLive(c) && c.owner !== c411OwnerId ? c : null;
  }
  function setClaim(mc, on) {
    const all = readObj(C411_CLAIM_KEY) || {};
    Object.keys(all).forEach((k) => claimLive(all[k]) || delete all[k]);
    if (on) all[mc] = { owner: c411OwnerId, mc, t: Date.now() };
    else if (all[mc]?.owner === c411OwnerId) delete all[mc];
    saveObj(C411_CLAIM_KEY, all);
  }
  async function waitForOtherTab(mc, since) {
    for (const start = Date.now(); Date.now() - start < 40000; ) {
      const hit = getC411Cached(mc);
      if (hit?.ok && hit.ts >= since) return { hit };
      if (!otherClaim(mc)) return {};
      await Promise.race([sleep(1000), new Promise((r) => c411Wakers.push(r))]);
    }
    return { stuck: true };
  }
  async function fetchC411(mc) {
    const startedAt = Date.now();
    let data, html;
    try {
      html = await gmGetHtml(C411_URL + docketFromMc(mc));
      data = isC411Challenge(html) ? c411Fail({ challenge: true }) : parseC411Page(html);
    } catch (err) {
      const auth = /^HTTP 40[13]$/.test(err.message);
      data = auth && session.c411 === false ? C411_LOGIN : c411Fail({ slow: err.message === '429', challenge: err.message === 'HTTP 403' });
    }
    if (data.login) setSession('c411', false);
    else if (data.ok) c411Answered();
    // At most 5 seconds: the chips never wait longer for these pages. If one fails they show without it, and the next look after 5 minutes tries again.
    const extra = (job) => Promise.race([job, sleep(5000).then(() => Promise.reject())]).catch(() => void (data.retryAt = Date.now() + 300000));
    if (needsComments(data)) data.dbNote = (await extra(readBrokerComments(html))) || '';
    if (needsHistory(data)) {
      data.authHist = (await extra(readAuthHistory(html))) || {};
      useAuthHistory(data);
    }
    setC411Cached(mc, data, startedAt);
    // Saved before the claim is released, so waiting tabs use this answer instead of asking again.
    persistCaches();
    return getC411Cached(mc) || data;
  }
  const c411Queue = makeQueue(2);
  // Returns null when another tab claimed this carrier while we were in line.
  async function fetchC411Claimed(mc, takeOver) {
    if (!takeOver && otherClaim(mc)) return null;
    setClaim(mc, true);
    const beat = setInterval(setClaim, 5000, mc, true);
    try {
      return await Promise.race([fetchC411(mc), sleep(30000).then(() => getC411Cached(mc) || c411Fail())]);
    } finally {
      clearInterval(beat);
      setClaim(mc, false);
    }
  }
  async function shareC411(mc, force) {
    let focused = document.hasFocus();
    let takeOver = false;
    for (;;) {
      const cached = !force && getC411Cached(mc);
      if (cached) return cached;
      const claim = !takeOver && otherClaim(mc);
      if (claim) {
        const out = await waitForOtherTab(mc, claim.t);
        if (out.hit) return out.hit;
        takeOver = !!out.stuck;
        // The other tab just failed: use that instead of every tab asking again.
        const rec = readCache('c411')[mc];
        if (!force && session.c411 === false) return C411_LOGIN;
        if (!force && c411BackedOff()) return c411Fail({ challenge: true });
        if (!force && rec && !fgGood(rec) && Date.now() - rec.ts < 20000) return { ok: false, hasFg: false, error: !!rec.error, login: !!rec.login };
      } else if (!focused) {
        // Let the tab in front go first.
        focused = true;
        await sleep(250 + Math.random() * 100);
      } else {
        const out = await c411Queue(() => fetchC411Claimed(mc, takeOver));
        if (out) return out;
        takeOver = false;
      }
    }
  }
  function lookupC411(mc, force) {
    mc = normMc(mc);
    if (!mc) return Promise.resolve(c411Fail());
    if (c411Inflight[mc]) return c411Inflight[mc];
    if (!force) {
      const cached = getC411Cached(mc);
      if (cached) return Promise.resolve(cached);
      if (session.c411 === false) return Promise.resolve(C411_LOGIN);
      if (c411Cooling()) {
        retryAfterC411Backoff();
        return Promise.resolve(c411Fail({ challenge: true }));
      }
      if (failFresh('c' + mc)) return Promise.resolve(c411Fail());
    }
    return (c411Inflight[mc] = shareC411(mc, force)
      .catch(() => c411Fail())
      .then((out) => {
        delete c411Inflight[mc];
        if (out.login) return out;
        if (!out.error) delete failAt['c' + mc];
        else if (out.challenge || out.slow) {
          noteC411Blocked();
          retryAfterC411Backoff();
        } else noteFail('c' + mc, 300000);
        return out;
      }));
  }
  // Show a result, but never replace a good one with a failure.
  function applyC411ToMc(mc, fg) {
    const st = mcStore[mc];
    if (!st) return;
    if (fgGood(fg) || !fgGood(st.fg)) st.fg = fg;
    notifyMc(mc);
  }
  function refreshC411WrapsFromCache() {
    threadMcs().forEach((mc) => {
      const hit = getC411Cached(mc);
      const cur = mcStore[mc]?.fg;
      if (hit && !(fgGood(cur) && cur.ts === hit.ts)) applyC411ToMc(mc, hit);
    });
  }
  // A chip that was clicked to open Carrier411: refresh it when you come back.
  function markC411Clicked(mc) {
    c411Clicked[mc] = Date.now();
  }
  function retryClickedC411() {
    if (!inGmail()) return;
    Object.keys(c411Clicked).forEach((mc) => Date.now() - c411Clicked[mc] > 15 * 60000 && delete c411Clicked[mc]);
    Object.keys(c411Clicked).slice(0, 8).forEach((mc) => {
      const show = (fg) => {
        applyC411ToMc(mc, fg);
        if (fgGood(fg)) delete c411Clicked[mc];
      };
      const hit = getC411Cached(mc);
      if (hit) return show(hit);
      if (mcStore[mc]) {
        mcStore[mc].fg = null;
        notifyMc(mc);
      }
      lookupC411(mc, true).then(show);
    });
  }
  // Safety net for a missed cross-tab update: while a chip says "Loading", re-read the shared results for up to a minute.
  let c411PaintTimer = 0;
  function stopC411PaintWatch() {
    clearInterval(c411PaintTimer);
    c411PaintTimer = 0;
  }
  function armC411PaintWatch() {
    if (document.hidden || isPaused() || c411PaintTimer) return;
    const since = Date.now();
    let last = null;
    c411PaintTimer = setInterval(() => {
      if (document.hidden || isPaused() || Date.now() - since > 60000 || !document.querySelector('.hwy-c411-hit [data-ss-c411-loading]')) return stopC411PaintWatch();
      const raw = read(C411_CACHE_KEY, '{}');
      if (raw === last) return;
      last = raw;
      if (!caches.c411.dirty) caches.c411.mem = null;
      refreshC411WrapsFromCache();
      schedulePaintBar();
    }, 600);
  }
  // On carrier411.com itself: read the open page, so Gmail shows it without another request.
  function startC411PageHint() {
    const readPageNow = () => {
      if (document.hidden) return;
      const html = document.documentElement.innerHTML;
      if (isC411Challenge(html)) return;
      const live = parseC411Page(html);
      if (live.login) return setSession('c411', false);
      if (c411LooksSignedIn(html)) setSession('c411', true);
      const m = location.search.match(/docket=MC0*(\d+)/i);
      if (m) setC411Cached(m[1], live);
    };
    readPageNow();
    window.addEventListener('pageshow', readPageNow);
    document.addEventListener('visibilitychange', readPageNow);
  }

  // ==== Changes made in other tabs ====
  function closeCalloutIf(isSetup) {
    const co = document.getElementById('ss-ss-callout');
    if (co && !!co.querySelector('.ss-co-field') === isSetup) hideSsCallout();
  }
  let c411RefreshSoon = 0;
  const TAB_EVENTS = {
    [ORG_MC_NEED_KEY]: () => (orgMcNeedMem = null),
    [C411_CLAIM_KEY]: wakeC411Waiters,
    [C411_CACHE_KEY]() {
      if (!caches.c411.dirty) caches.c411.mem = null;
      wakeC411Waiters();
      if (document.hidden || c411RefreshSoon) return;
      // Several tabs often write within a few ms; one repaint covers them all.
      c411RefreshSoon = setTimeout(() => {
        c411RefreshSoon = 0;
        if (!document.hidden && !isPaused()) refreshC411WrapsFromCache();
      }, 150);
    },
    [CACHE_KEY]() {
      if (!caches.hwy.dirty) caches.hwy.mem = null;
      adoptCachedHwySoon();
    },
    [C411_BACKOFF_KEY](oldV, newV, remote) {
      const [was, now] = [parseObj(oldV), parseObj(newV)];
      if (remote !== false && was && (was.until || was.n) && now && !now.until && !now.n && session.c411 !== false) refreshOpenC411AfterLogin();
    },
    [ORG_MC_KEY](oldV, newV) {
      ignoreListMem = null;
      const [was, now] = [parseMcList(oldV), parseMcList(newV)];
      if (now.length) closeCalloutIf(true);
      syncMcBadge();
      now.forEach(dropOrgMcWraps);
      if (was.some((mc) => !now.includes(mc))) rescanAfterIgnoreChange();
      refreshIgnoreListUi();
    },
    ss_org_mc_snooze: () => closeCalloutIf(true),
    [SETTINGS_KEY]() {
      const was = settingsMem;
      settingsMem = null;
      if (was && was.paused !== isPaused()) applyPausedState();
      if (!document.hidden) applyUiMode();
      if (!document.activeElement?.matches?.('.ss-set-num, .ss-set-range, .ss-org-mc')) refreshPanel();
    }
  };
  ['hwy', 'c411'].forEach((site) => {
    TAB_EVENTS[SITES[site].key] = (oldV, newV, remote) => {
      if (remote !== false && String(read(SITES[site].key, '')) === String(newV) && /^[01]$/.test(newV)) setSession(site, newV === '1', true);
    };
  });
  if (typeof GM_addValueChangeListener === 'function') {
    Object.keys(TAB_EVENTS).forEach((key) => GM_addValueChangeListener(key, (name, oldV, newV, remote) => quiet(() => TAB_EVENTS[key](oldV, newV, remote))));
  }

  // ==== Tips. All of them open under their anchor, or above it when there is no room. ====
  // Last on the page, so a tip also shows on top of the open settings menu.
  const inPage = (box) => document.documentElement.append(box);
  function placeNear(box, anchor, gap) {
    const r = anchor.getBoundingClientRect();
    const [w, h] = [box.offsetWidth, box.offsetHeight];
    const below = r.bottom + gap + h <= window.innerHeight - 8;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    box.style.left = Math.round(left) + 'px';
    box.style.top = Math.round(below ? r.bottom + gap : Math.max(8, r.top - h - gap)) + 'px';
    return { below, caret: Math.min(Math.max(r.left + r.width / 2 - left - 6, 12), w - 20) };
  }
  // First line bold, the rest under it.
  function tipBody(text) {
    const [head, ...rest] = String(text).split('\n');
    return rest.length ? [el('div', 'ss-tip-head', head), el('div', '', rest.join('\n'))] : [head];
  }
  const isHovered = (n) => !!n && n.isConnected && !!quiet(() => n.matches(':hover'));
  let fastTipEl = null;
  let fastTipAnchor = null;
  function hideFastTip() {
    if (fastTipEl) fastTipEl.remove();
    fastTipEl = fastTipAnchor = null;
  }
  // text: a string, or { plain, lines: [{ text, hi }] }
  function showFastTip(anchor, text) {
    const plain = String((isObj(text) ? text.plain : text) || '');
    if (!anchor || !plain || (fastTipAnchor === anchor && fastTipEl?.getAttribute('data-ss-tip') === plain)) return;
    hideFastTip();
    const r = anchor.getBoundingClientRect();
    if (!anchor.isConnected || !r.width || !r.height) return;
    fastTipAnchor = anchor;
    fastTipEl = el('div', 'ss-fast-tip', null, { 'data-ss-tip': plain });
    if (text.lines) fastTipEl.append(...text.lines.map((l, i) => el('div', (i ? '' : 'ss-tip-head') + (l.hi ? ' ss-tip-hwy' : ''), l.text)));
    else fastTipEl.append(...tipBody(plain));
    inPage(fastTipEl);
    placeNear(fastTipEl, anchor, 4);
  }
  // text may be a function: it is read when the pointer arrives.
  function bindHoverTip(n, text) {
    const bound = n._ssTip !== undefined;
    n._ssTip = text || '';
    if (bound) return n;
    n.addEventListener('mouseenter', () => {
      const t = typeof n._ssTip === 'function' ? n._ssTip() : n._ssTip;
      if (t && !n.classList.contains('ss-copied')) showFastTip(n, t);
    });
    n.addEventListener('mouseleave', hideFastTip);
    return n;
  }
  function flashCopied(anchor, restoreTip) {
    showFastTip(anchor, 'Copied');
    setTimeout(() => (restoreTip && isHovered(anchor) ? showFastTip(anchor, restoreTip) : hideFastTip()), 1400);
  }
  // The light panel under Connected / Not connected / DNU.
  let connTipEl = null;
  let connTipAnchor = null;
  function hideConnTip() {
    connTipAnchor = null;
    if (connTipEl) connTipEl.style.display = 'none';
  }
  function bindConnTip(pill, text, wrap) {
    pill.addEventListener('mouseenter', () => {
      inPage((connTipEl = connTipEl || el('div', '', null, { 'data-ss-panel': '1' })));
      connTipAnchor = pill;
      connTipEl.className = 'ss-conn-tip' + (wrap ? ' ss-conn-tip-wrap' : '');
      connTipEl.replaceChildren(...tipBody(typeof text === 'function' ? text() : text));
      connTipEl.style.display = 'block';
      placeNear(connTipEl, pill, 4);
    });
    pill.addEventListener('mouseleave', hideConnTip);
    return pill;
  }
  // The authority card under "Active 3y 4m".
  let authAgeCard = null;
  function hideAuthAgeCard() {
    if (authAgeCard) authAgeCard.remove();
    authAgeCard = null;
  }
  const fgAgeMonths = (fg) => (isNum(fg.effectiveMonths) ? fg.effectiveMonths : fg.authMonths);
  const authRedYears = () => (loadThresh().authAgeYears >= 0 ? loadThresh().authAgeYears : 1);
  const isYoungAuth = (fg) => isNum(fgAgeMonths(fg)) && Number(fgAgeMonths(fg)) < authRedYears() * 12;
  // Why the Active pill is red besides a young authority, or ''.
  function majorChange(fg) {
    const years = loadThresh().changeYears;
    const within = (months) => isNum(months) && Number(months) <= years * 12;
    if (within(fg.nameChange?.monthsAgo)) return 'Renamed within ' + plural(years, 'year');
    if (within(fg.startedMonths) && fg.authMonths - fg.startedMonths >= 12) return 'DOT is under ' + plural(years, 'year') + ' old, but the MC is older';
    return fg.recent90dChange ? fg.lastChange || 'Contact info changed in the last 90 days' : '';
  }
  // What the authority pill says: color, text, and the first line of its hover.
  function authState(fg) {
    const limit = authRedYears() * 12;
    const under = 'Authority under ' + plural(authRedYears(), 'year');
    const months = isNum(fg.authMonths) ? fg.authMonths : fg.effectiveMonths;
    const major = majorChange(fg);
    // New authority on an older DOT: it was restarted, or FMCSA changed the date.
    const restarted = isNum(months) && months < limit && fg.startedMonths >= limit;
    const text = authAgeLabel(months) + (restarted ? ' \u00b7 DOT ' + Math.floor(fg.startedMonths / 12) + 'y' : '');
    if (fg.authority === 'inactive') return ['fail', 'Inactive', 'No active carrier authority'];
    if (fg.revoking) return ['fail', 'Revocation pending', 'The authority is about to be revoked'];
    if (major || isYoungAuth(fg)) return ['fail', text, major || under];
    if (restarted) return ['basic-mid', text, under + ', but the DOT is older'];
    return ['pass', text, 'Clean authority (no major changes in ' + plural(loadThresh().changeYears, 'year') + ')'];
  }
  const authHash = (fg) => (fg.authority !== 'inactive' && !fg.revoking && (majorChange(fg) || fg.nameChange || fg.addrChanges || fg.phoneChanges) ? '#contactchangealert' : '#authority');
  const plural = (n, word, many) => n + ' ' + word + (Number(n) === 1 ? '' : many || 's');
  function showAuthAgeCard(anchor, fg) {
    hideFastTip();
    hideAuthAgeCard();
    const card = (authAgeCard = el('div', 'ss-auth-card'));
    const line = (...pairs) => {
      const row = el('div', 'ss-auth-line');
      pairs.filter((p) => p[1]).forEach(([label, rest], i) => row.append(i ? ' \u00b7 ' : '', el('b', '', label), rest));
      if (row.textContent) card.append(row);
    };
    const [color, , why] = authState(fg);
    card.append(el('div', 'ss-auth-head ss-auth-' + color, (color === 'pass' ? '\u2713 ' : '\u26a0 ') + why));
    const ch = fg.nameChange;
    line(['Renamed ', ch?.date && authDateShort(ch.date) + ': ' + ch.fromName + ' \u2192 ' + ch.toName]);
    const age = authAgeShort(fg.authMonths);
    const h = fg.authHist || {};
    line(['DOT started: ', fg.startedDate && authDateShort(fg.startedDate)], [capFirst(h.moved ? 'carrier' : fg.authKind || 'MC') + ' authority since: ', fg.authSince && authDateShort(fg.authSince) + (age ? ' (' + age + ')' : '')]);
    line(['Switched to ' + fg.authKind + ' authority: ', h.moved && authDateShort(h.moved)]);
    line(['Was inactive: ', h.gap && fg.authMonths < 24 && authDateShort(h.gap) + ' to ' + authDateShort(h.since)]);
    line(['MC on record since: ', !h.since && monthsSinceDate(parseAuthDate(fg.firstRecord)) - fg.authMonths >= 12 && authDateShort(fg.firstRecord)]);
    const [ac, pc] = [fg.addrChanges || 0, fg.phoneChanges || 0];
    line(['Authority history: ', ac + pc > 0 && plural(ac, 'address change') + ', ' + plural(pc, 'phone change')]);
    const caret = el('span', 'ss-auth-caret');
    card.append(caret);
    inPage(card);
    const at = placeNear(card, anchor, 10);
    card.classList.add(at.below ? 'ss-auth-below' : 'ss-auth-above');
    caret.style.left = Math.round(at.caret) + 'px';
  }
  document.addEventListener(
    'scroll',
    () => {
      hideConnTip();
      hideAuthAgeCard();
      if (!isHovered(fastTipAnchor)) hideFastTip();
    },
    true
  );
  // A repaint can remove the hovered pill without a mouseleave.
  document.addEventListener('mouseover', () => connTipAnchor && !connTipAnchor.isConnected && hideConnTip(), true);

  // ==== Pills ====
  const SHORT_LABELS = { [DB_REPORT]: '\ud83e\udd21 DB report', 'Double broker risk': 'DB risk', 'Domain Mismatch': 'Mismatch', 'Not connected': 'Not conn.', 'No carrier email': 'No email', Connected: 'Conn.' };
  const shortPillLabel = (text) => SHORT_LABELS[text] || text.replace(/^(\d+|\?) units?$/, '$1u');
  function addPill(parent, cls, text, title) {
    const p = el('span', 'hwy-mc-pill ' + cls, text);
    if (shortPillLabel(text) !== text) p.setAttribute('data-ss-short', shortPillLabel(text));
    if (title) bindHoverTip(p, title);
    parent.append(p);
    return p;
  }
  const markImg = (ok) => el('img', ok ? 'hwy-check' : 'hwy-x', null, { src: ok ? HWY_CHECK : HWY_X, alt: '', width: 13, height: 13, draggable: 'false' });

  // ---- Plates and VINs in the email, checked against the carrier's Highway equipment list
  const wordSet = (s) => new Set(s.split(' '));
  const PLATE_STOP = wordSet(
    'IS AM PM AT TO OF ON NO BE AS BY UP IT IF SO AN MY ME WE HE DO GO THE AND FOR ARE WAS HAS HAD NOT BUT OUT ETA APT PO ST RD AVE HWY MI HR HRS MIN MINS MILE MILES ' +
      'EMPTY LOAD LOADED AWAY FROM WITH THIS THAT UNIT UNITS TRUCK TRUCKS TRAILER TRAILERS PLATE PLATES TAG TAGS LATE LEFT LIVE DISPATCH DRIVER PHONE EMAIL'
  );
  const PLATE_UNITS = wordSet('LB LBS KG KGS FT IN MI HR HRS MPH TON TONS PCS DEG GAL OZ CM MM KM F C');
  const badSuffix = (p) => {
    const s = p.match(/[A-Z]+$/)?.[0];
    return !!s && (PLATE_UNITS.has(s) || PLATE_STOP.has(s));
  };
  function plateLooksLikeMeasure(text, start, end) {
    const after = text.slice(end, end + 20);
    const before = text.slice(Math.max(0, start - 14), start);
    return (
      /^\s*(LBS?|#|POUNDS?|KGS?|KILOS?|FEET|FT\b|INCH(?:ES)?|IN\b|MILES?|MI\b|KMS?|HOURS?|HRS?\b|MINS?\b|MINUTES?|AWAY|OUT\b|EMPTY|LOADED|LATE|PALLETS?|SKIDS?|CASES?|PIECES?|MPH|DEGREES?)\b/.test(after) ||
      /\$\s*$|\b(?:RATE|RPM|PAY|WEIGHT|WT|LBS?|POUNDS?)\s*$/.test(before)
    );
  }
  // cue: the word "plate" or "tag" is right next to it.
  function looksLikePlateToken(p, cue) {
    if (p.length < (cue ? 5 : 6) || p.length > 8 || PLATE_STOP.has(p) || badSuffix(p)) return false;
    if (/^(MC|DOT|US|USDOT)[0-9]+$|^[0-9]{2,3}X[0-9]{2,3}$|^X[0-9]+$|^[0-9]+X$/.test(p)) return false;
    const prefix = p.match(/^[A-Z]+/)?.[0] || '';
    const nums = p.replace(/[^0-9]/g, '').length;
    if (prefix && PLATE_STOP.has(prefix) && nums === p.length - prefix.length) return false;
    if (!cue && USPS_ST[prefix] && p.length === 7 && nums === 5) return false;
    return nums === p.length ? !!cue : nums >= 2;
  }
  function plateKindFromLeft(left) {
    const last = (re) => [...left.matchAll(re)].pop()?.index ?? -1;
    const trailer = last(/\b(?:TRAILERS?|TRLRS?|TRL)\b/g);
    const truck = last(/\b(?:TRUCKS?|TRACTORS?|POWER\s*UNITS?)\b/g);
    return trailer === truck ? 'unlabeled' : trailer > truck ? 'trailer' : 'truck';
  }
  function findEquipMentions(text) {
    const upper = squash(text).toUpperCase();
    const found = { truck: [], trailer: [], unlabeled: [], vins: [] };
    const used = new Set();
    const use = (at, len) => {
      for (let k = at; k < at + len; k++) used.add(k);
    };
    for (const m of upper.matchAll(/\b([A-HJ-NPR-Z0-9]{17})\b/g)) {
      if (!/[A-Z]/.test(m[1]) || !/[0-9]/.test(m[1])) continue;
      found.vins.push(m[1]);
      use(m.index, 17);
    }
    const plate = (raw, at, cue) => {
      const p = alnum(raw);
      if (used.has(at) || !looksLikePlateToken(p, cue) || plateLooksLikeMeasure(upper, at, at + raw.length)) return;
      use(at, raw.length);
      found[plateKindFromLeft(upper.slice(Math.max(0, at - 36), at))].push(p);
    };
    const near = /\b([0-9]{1,3}[A-Z]{2,4}[0-9]{1,4}|[A-Z]{1,3}[\- ]?[0-9]{3,6}[A-Z]{0,2}|[A-Z]{3,4}[0-9]{2,4}|[0-9]{3,6}[\- ]?[A-Z]{1,3}|[0-9]{5,8})\b/g;
    for (const cue of upper.matchAll(/\b(?:LICENSE\s*PLATES?|LIC(?:ENSE)?\s*PLATES?|PLATES?|PLTS?|TAGS?|L\/P|\bLP\b)(?:\s*(?:#|NO\.?|NUM(?:BER)?)?)?:?/g)) {
      const from = Math.max(0, cue.index - 14);
      for (const m of upper.slice(from, cue.index + cue[0].length + 24).matchAll(near)) plate(m[0], from + m.index, true);
    }
    for (const m of upper.matchAll(/\b([0-9]{1,3}[A-Z]{3}[0-9]{1,3}|[A-Z]{1,3}[-\s]?[0-9]{4,6}[A-Z]{0,2}|[0-9]{4,6}[-\s]?[A-Z]{1,3})\b/g)) plate(m[0], m.index, false);
    Object.keys(found).forEach((k) => (found[k] = uniq(found[k])));
    return found;
  }
  // { truckPlate, trailerPlate, truckVin }: pills for what the email mentions.
  function planEquipPills(msg, mc, hwy) {
    if (!extrasOn('hwy', ['truckPlate', 'trailerPlate', 'truckVin'])) return {};
    const found = findEquipMentions(unquotedMessageText(messageBodyBox(msg)));
    const plates = found.truck.length + found.trailer.length + found.unlabeled.length;
    if ((plates && extrasOn('hwy', ['truckPlate', 'trailerPlate'])) || (found.vins.length && extrasOn('hwy', ['truckVin']))) loadHwyVehicles(mc, hwy.id, hwy);
    if (!Array.isArray(hwy.vehicles)) return {};
    const list = (test, key) => hwy.vehicles.filter((v) => v?.[key] && test(v.kind === 'trailer')).map((v) => v[key]);
    const [trucks, trailers, vins] = [list((t) => !t, 'plate'), list((t) => t, 'plate'), list((t) => !t, 'vin')];
    const spec = (text, vals, have) => {
      if (!vals.length) return null;
      const ok = vals.some((v) => have.includes(v));
      return { text, vals, ok, cls: ok ? 'hwy-mc-pass' : 'hwy-mc-fail', title: (ok ? 'On' : 'Not on') + " this carrier's Highway equipment list." };
    };
    return {
      truckPlate: spec('Truck plate', found.truck.concat(found.unlabeled.filter((p) => trucks.includes(p))), trucks),
      trailerPlate: spec('Trailer plate', found.trailer.concat(found.unlabeled.filter((p) => !trucks.includes(p) && trailers.includes(p))), trailers),
      truckVin: spec('Truck VIN', found.vins, vins)
    };
  }

  // ---- Hovering a plate, VIN or rate pill highlights it in the email
  let eqHiState = null;
  function findTokenHitsInText(text, tokens) {
    const esc = (c) => c.replace(/[^A-Z0-9]/gi, '\\$&');
    const alts = tokens.filter((t) => t && t.length >= 4).map((t) => [...t].map(esc).join('[ \\-.\\u00a0]*'));
    if (!alts.length) return [];
    alts.sort((a, b) => b.length - a.length);
    return [...text.matchAll(new RegExp('(?<![A-Z0-9])(?:' + alts.join('|') + ')(?![A-Z0-9])', 'gi'))].map((m) => ({ start: m.index, end: m.index + m[0].length }));
  }
  function unwrapEquipHi(root) {
    root.querySelectorAll('mark.ss-eq-hi').forEach((m) => {
      const p = m.parentNode;
      m.replaceWith(...m.childNodes);
      p.normalize();
      forgetText();
    });
  }
  function hideEquipHi() {
    eqHiState = null;
    unwrapEquipHi(document);
    document.querySelectorAll('.ss-rate-wrap.ss-eq-hi').forEach((n) => n.classList.remove('ss-eq-hi', 'ss-eq-hi-pass'));
  }
  function paintEquipHi() {
    if (!eqHiState?.msg?.isConnected) return hideEquipHi();
    const { msg, vals, fail } = eqHiState;
    const box = msg.querySelector('div.a3s, div.ii.gt') || msg;
    unwrapEquipHi(box);
    if (!vals.length) return;
    collectTextNodes(box)
      .filter((n) => isShown(n.parentElement))
      .forEach((n) => wrapHits(n, findTokenHitsInText(n.nodeValue, vals), (h, text) => el('mark', 'ss-eq-hi ' + (fail ? 'ss-eq-hi-fail' : 'ss-eq-hi-pass'), text)));
  }
  function bindHighlight(n, show) {
    n.addEventListener('mouseenter', show);
    n.addEventListener('mouseleave', hideEquipHi);
    return n;
  }
  function bindRateHi(n, msg, amount) {
    if (!n || !msg || amount == null) return n;
    return bindHighlight(n, () => {
      const wraps = msg.querySelectorAll('.ss-rate-wrap[data-ss-rate="' + amount + '"]');
      hideEquipHi();
      wraps.forEach((w) => w.classList.add('ss-eq-hi', 'ss-eq-hi-pass'));
      eqHiState = { msg, vals: wraps.length ? [] : uniq([String(amount), Number(amount).toLocaleString('en-US')]), fail: false };
      paintEquipHi();
    });
  }

  // ---- "Why Partial" list
  let partialPopEl = null;
  function closePartialPop() {
    if (partialPopEl) partialPopEl.remove();
    partialPopEl = null;
  }
  function togglePartialPop(anchor, mc, reasons) {
    const same = partialPopEl?._ssAnchor === anchor;
    closePartialPop();
    if (same) return;
    hideFastTip();
    const pop = (partialPopEl = el('div', 'ss-partial-pop'));
    pop._ssAnchor = anchor;
    const ul = el('ul');
    ul.append(...reasons.map((r) => el('li', '', r)));
    pop.append(el('b', '', 'Why Partial (Highway rules)'), ul, el('a', '', 'Open on Highway \u2197', { href: hwyPageUrl(mc), target: '_blank', rel: 'noopener noreferrer' }));
    const r = anchor.getBoundingClientRect();
    pop.style.left = Math.max(4, Math.min(window.innerWidth - 270, r.left + window.scrollX)) + 'px';
    pop.style.top = r.bottom + window.scrollY + 4 + 'px';
    inPage(pop);
  }
  document.addEventListener('mousedown', (ev) => partialPopEl && !ev.target.closest?.('.ss-partial-pop') && ev.target !== partialPopEl._ssAnchor && closePartialPop(), true);
  document.addEventListener('keydown', (ev) => ev.key === 'Escape' && closePartialPop(), true);

  // ---- Highway pills, one entry per setting. x = { hit, hwy, from, msg, mc, sumSender, equip }
  const plainPill = (hit, p) => p && addPill(hit, p.cls, p.text, p.title);
  function equipPill(x, spec) {
    if (!spec) return;
    const p = plainPill(x.hit, spec);
    p.append(markImg(spec.ok));
    bindHighlight(p, () => {
      eqHiState = { msg: x.msg, vals: spec.vals, fail: !spec.ok };
      paintEquipHi();
    });
  }
  // Read on hover: Carrier411 can answer after Highway.
  function unitsTip(mc) {
    const fg = srcOn('c411') && mcStore[mc]?.fg;
    if (!isNum(fg?.trucks)) return 'Power units on Highway';
    return 'Power units on Highway\nFMCSA: ' + plural(fg.trucks, 'truck') + (isNum(fg.inspections) ? ', ' + plural(fg.inspections, 'inspection') + ' in 2 years' : '');
  }
  const HWY_PILLS = {
    assessment({ hit, hwy, mc }) {
      const label = hwy.assessment || 'No assessment';
      const p = addPill(hit, pillClass(label) + ' ss-verdict', compactAssessment(label), label);
      const fail = isHwyFailLabel(label);
      if (!fail && !(/partial/i.test(label) && hwy.partialWhy?.length)) return;
      p.firstChild.nodeValue += ' \u25be';
      if (!fail) {
        p.classList.add('ss-partial-click');
        return onTap(p, () => togglePartialPop(p, mc, hwy.partialWhy));
      }
      p.classList.add('ss-fail-mail');
      p.append(mailIcoEl());
      bindHoverTip(p, 'Reply: you do not pass Highway');
      onTap(p, openHwyFailDraft);
    },
    units: ({ hit, hwy, mc }) => addPill(hit, unitsClass(hwy.fleet), unitsPillText(hwy.fleet), () => unitsTip(mc)),
    safety({ hit, hwy, mc }) {
      const p = addPill(hit, safetyClass(hwy.safety), safetyPillText(hwy.safety), () => safetyTip(hwy));
      p.addEventListener('mouseenter', () => loadSafetyLog(mc, hwy.id, () => isHovered(p) && showFastTip(p, safetyTip(hwy))));
    },
    alerts: ({ hit, hwy }) => plainPill(hit, alertPill({ count: hwy.alerts, types: hwy.alertTypes })),
    cargo: ({ hit, hwy }) => plainPill(hit, cargoPill(hwy.cargoAmt)),
    bipd: ({ hit, hwy }) => plainPill(hit, bipdPill(hwy.bipdAmt)),
    gl: ({ hit, hwy }) => plainPill(hit, glPill(hwy.glAmt)),
    connection({ hit, hwy, mc }) {
      if (connKind(hwy.connStatus) !== 'connected') return bindConnTip(addPill(hit, 'hwy-mc-noconn', 'Not connected'), 'Not connected on Highway');
      // Read on hover, so invite details that arrived after painting are shown.
      const tip = () => {
        const recs = [mcStore[mc]?.hwy, hwy, getCached(mc)];
        return connectedTip(recs.find((h) => connKind(h?.connStatus) === 'connected' && connLines(h).length) || hwy);
      };
      bindConnTip(addPill(hit, 'hwy-mc-pass', 'Connected'), tip, true);
    },
    dnu({ hit, hwy }) {
      if (!hwy.dnu && !isDnuStatus(hwy.connStatus)) return;
      if (hwy.dnuNote || hwy.dnuBy) bindConnTip(addPill(hit, 'hwy-mc-dnu', 'DNU'), dnuTip(hwy), true);
      else addPill(hit, 'hwy-mc-dnu', 'DNU', 'Highway Do Not Use is on');
    },
    domain({ hit, hwy, from, sumSender }) {
      const d = domainBadgeFor(from, hwy);
      const p = addPill(hit, d.cls, d.text, sumSender ? sumSenderTip(d.title, from) : d.title);
      if (d.check || d.text === 'Domain Mismatch') p.append(markImg(d.check));
    },
    truckPlate: (x) => equipPill(x, x.equip.truckPlate),
    trailerPlate: (x) => equipPill(x, x.equip.trailerPlate),
    truckVin: (x) => equipPill(x, x.equip.truckVin)
  };
  function paintHwyPills(hit, state, from, msg, mc, sumSender) {
    const hwy = state.hwy;
    const logo = logoImg(HWY_LOGO, 'Highway');
    hit.append(logo);
    if (hwy?.login) return addPill(hit, 'hwy-mc-wait', 'Sign in', 'Sign in to Highway');
    if (!hwy) return addPill(hit, 'hwy-mc-wait', 'Loading', 'Looking up Highway. Click the Highway icon to retry.');
    const x = { hit, hwy, from, msg, mc, sumSender, equip: planEquipPills(msg, mc, hwy) };
    loadSettings().hwy.forEach((row) => row.on && HWY_PILLS[row.id](x));
    const name = carrierDisplayName(mc, state);
    bindHoverTip(logo, name ? name + ' (open Highway)' : 'Open Highway');
  }

  // ---- Carrier411 pills
  const C411_PILLS = {
    fg(hit, fg) {
      if (!fg.hasFg) return addPill(hit, 'hwy-mc-partial ss-fgok', 'No FG', 'No FreightGuard reports');
      addPill(hit, 'hwy-mc-fail ss-fgbad', ('FG ' + compactFgDate(fg.date)).trim(), fgTipText(fg));
    },
    rating(hit, fg) {
      const none = { text: 'NR', cls: 'hwy-mc-wait', title: 'Carrier411 safety rating not listed yet. Click the badge to open Carrier411.' };
      plainPill(hit, ratingPill(fg.rating) || none);
    },
    related: (hit, fg) => fg.related && addPill(hit, 'hwy-mc-fail', 'Related cos', 'Carrier411: related companies detected'),
    dbReport(hit, fg) {
      if (fg.dbReport) addPill(hit, 'hwy-mc-fail', DB_REPORT, dbReportTip(fg));
      else if (fg.dbNote) addPill(hit, 'hwy-mc-basic-mid', DB_REPORT, dbReportTip(fg));
    },
    dbRisk: (hit, fg) => fg.dbRisk && addPill(hit, 'hwy-mc-basic-mid', 'Double broker risk', 'Carrier411\'s AI sees signs of possible double brokering. This is not a report.'),
    loss: (hit, fg) => fg.loss && addPill(hit, 'hwy-mc-dnu', 'Freight loss', 'Carrier411: unjustified loss of freight reported'),
    authAge(hit, fg, mc) {
      if (!fg.authority && !isNum(fgAgeMonths(fg))) return;
      const [color, text] = authState(fg);
      const a = el('a', 'hwy-mc-pill hwy-mc-' + color, text, {
        href: C411_URL + docketFromMc(mc) + authHash(fg),
        target: '_blank',
        rel: 'noopener noreferrer',
        'data-ss-auth-age': '1'
      });
      a.addEventListener('mouseenter', () => showAuthAgeCard(a, fg));
      a.addEventListener('mouseleave', hideAuthAgeCard);
      a.addEventListener('click', (ev) => ev.stopPropagation());
      hit.append(a);
    }
  };
  function paintC411Pills(hit, state, mc) {
    const fg = state.fg;
    const logo = logoImg(C411_LOGO, 'Carrier411');
    hit.append(logo);
    if (fg?.login || (session.c411 === false && !fgGood(fg))) {
      bindHoverTip(logo, 'Login to Carrier411');
      const p = addPill(hit, 'hwy-mc-wait ss-login-action', 'Sign in to Carrier411', 'Carrier411 is signed out in this browser. Click to open the Carrier411 sign-in page.');
      return onTap(p, () => window.open(C411_LOGIN_URL, '_blank', 'noopener'));
    }
    if (!fg) {
      addPill(hit, 'hwy-mc-wait', 'Loading', 'Looking up Carrier411').setAttribute('data-ss-c411-loading', '1');
      return armC411PaintWatch();
    }
    if (fg.error) {
      addPill(hit, 'hwy-mc-wait', 'Retry', 'Carrier411 lookup did not finish. Click the Carrier411 icon to retry.');
      return scheduleC411AutoRetry(mc);
    }
    bindHoverTip(logo, 'Open Carrier411 for ' + docketFromMc(mc));
    if (fg.unknown) return addPill(hit, 'hwy-mc-wait', 'Not on Carrier411', 'Carrier411 has no company with this MC');
    const on = loadSettings().c411.filter((r) => r.on).map((r) => r.id);
    if (on.includes('fg')) C411_PILLS.fg(hit, fg);
    on.filter((id) => id !== 'fg').forEach((id) => C411_PILLS[id](hit, fg, mc));
  }
  // "Retry" tries once more by itself after 5 s (once per carrier per page).
  const c411AutoRetried = new Set();
  function scheduleC411AutoRetry(mc) {
    if (c411AutoRetried.has(mc)) return;
    c411AutoRetried.add(mc);
    setTimeout(() => {
      const fg = mcStore[mc]?.fg;
      if (!fg?.error || fg.login || session.c411 === false || c411Cooling()) return;
      delete failAt['c' + mc];
      lookupC411(mc).then((r) => applyC411ToMc(mc, r));
    }, 5000);
  }

  // ==== Where things are in Gmail ====
  const THREAD_SUBJ_SEL = 'h2.hP, h2[data-thread-perm-id], h2[data-legacy-thread-id]';
  const QUOTE_SEL = '.gmail_quote, .gmail_extra, blockquote.gmail_quote';
  const EDIT_SEL = '[contenteditable="true"], [g_editable="true"], [role="dialog"], #compose-dialog, #reply-editor, [role="search"]';
  const MAIL_SEL = THREAD_SUBJ_SEL + ', .h7, div.kv, .adn, .gs, [data-legacy-message-id], div.a3s, div.ii.gt, .iA.g6';
  const OFF_SEL =
    EDIT_SEL + ', input[name="q"], textarea, div.Am.Al, div.editable, [aria-label="New Message"], [aria-label^="Message Body"], [aria-label^="Message body"], ' +
    '[role="navigation"], nav, aside, .nH.Hd, .nH.oy8, .aeN, .bkK, .dw, #chat-box';
  const OWN_FIXED = '#ss-intel-bar, #ss-hwy-c411-panel, #ss-hwy-c411-set-wrap, #ss-ss-callout, #ss-dat-rates, #ss-dat-rates-btn, .ss-fast-tip, .ss-conn-tip';
  const OWN_INLINE = '.hwy-mc-wrap, .ss-rate-wrap, .ss-intel-msg, .ss-intel-card, .ss-intel-host, tr.ss-intel-tr, mark.ss-eq-hi, a[data-ss-load]';
  const inQuoted = (node) => !!(node.nodeType === 3 ? node.parentElement : node)?.closest(QUOTE_SEL + ', .gmail_attr, .adL');
  const inOpenThreadMail = (n) => !n.closest('tr.zA, ' + EDIT_SEL) && !!n.closest(MAIL_SEL + ', [data-message-id], .nH.a98, .nH.ao8');
  // Compose, search, navigation. Gmail mounts the open conversation inside .bkK, so mail there still counts.
  const isOffTargetSurface = (n) => !inOpenThreadMail(n) && !!n.closest(OFF_SEL);
  const isIntendedMailSurface = (n) => !!n.closest(OWN_FIXED) || (inOpenThreadMail(n) && !!n.closest(MAIL_SEL)) || isFullMessageView();
  const inComposeOrSignature = (n) => !!n.closest('[contenteditable="true"], [g_editable="true"], .gmail_signature');
  const inInboxList = (n) => !!n.closest('tr.zA');
  const skipScanNode = (n) => !n || inInboxList(n) || isOffTargetSurface(n);
  const threadSubjectIn = (root) => root?.querySelector(THREAD_SUBJ_SEL) || null;
  // The whole message a node belongs to: the outermost kind of message box that is there.
  const MSG_BOXES = ['.h7', 'div.kv', '.adn', '.adf', '.gs', '[data-legacy-message-id]'];
  const messageRoot = (n) => MSG_BOXES.map((s) => n?.closest(s)).find(Boolean) || null;
  const messageBodyBox = (msg) => ['div.a3s', 'div.ii.gt', '.iA.g6'].map((s) => msg?.querySelector(s)).find(Boolean) || msg;

  // Layout answers are kept until the current task ends (Gmail cannot change the page in the middle of our task).
  let taskMemo = null;
  function memoTask() {
    if (!taskMemo) {
      taskMemo = { text: new Map(), tids: new Map(), shown: new Map(), ign: new Map(), msgs: new Map() };
      queueMicrotask(() => (taskMemo = null));
    }
    return taskMemo;
  }
  function isShown(n) {
    const memo = memoTask().shown;
    if (!memo.has(n)) {
      const r = n.getBoundingClientRect();
      const st = getComputedStyle(n);
      memo.set(n, !n.closest('[hidden], [aria-hidden="true"]') && r.width >= 2 && r.height >= 2 && st.display !== 'none' && st.visibility !== 'hidden');
    }
    return memo.get(n);
  }
  function openThreadRoot() {
    const memo = memoTask();
    if (memo.root === undefined || (memo.root && !memo.root.isConnected)) memo.root = findOpenThreadRoot();
    return memo.root;
  }
  function threadSubjectEl() {
    const list = [...document.querySelectorAll(THREAD_SUBJ_SEL)].concat([...document.querySelectorAll('[role="main"] h2')]);
    return list.find((h) => !inInboxList(h) && !h.closest('[role="dialog"], [contenteditable="true"]') && isShown(h)) || null;
  }
  const threadHasMessages = (n) => !!n?.querySelector('.h7, .adn, div.a3s, div.kv .iA.g6, .gs .iA.g6');
  function climbThreadRoot(start) {
    let best = null;
    for (let n = start; n && n !== document.body; n = n.parentElement) {
      if (n.getAttribute('role') === 'main') return best || (threadHasMessages(n) ? n : null);
      if (isOffTargetSurface(n) && n !== start) break;
      if (threadHasMessages(n)) best = n;
      if (n.querySelectorAll('tr.zA').length > 1 || n.querySelectorAll(THREAD_SUBJ_SEL).length > 1) break;
    }
    return best;
  }
  function findOpenThreadRoot() {
    if (isFullMessageView()) return document.body;
    const h2 = threadSubjectEl();
    let root = h2 && (climbThreadRoot(h2.parentElement) || h2.closest('.nH.a98, .nH.ao8') || h2.parentElement);
    if (!threadHasMessages(root)) {
      const main = document.querySelector('[role="main"]') || document.body;
      const body = [...main.querySelectorAll('div.a3s, div.ii.gt')].find((b) => !skipScanNode(b) && isShown(b));
      if (body) root = climbThreadRoot(body) || body.parentElement;
    }
    return !root || (isOffTargetSurface(root) && !threadHasMessages(root)) || threadGone(root) ? null : root;
  }
  // The reading pane shows "No conversations selected".
  function paneIsEmpty() {
    const memo = memoTask();
    if (memo.empty !== undefined) return memo.empty;
    const words = document.createTreeWalker(document.querySelector('[role="main"]') || document.body, NodeFilter.SHOW_TEXT);
    memo.empty = false;
    while (!memo.empty && words.nextNode()) memo.empty = /^\s*No conversations selected\.?\s*$/i.test(words.currentNode.nodeValue) && isShown(words.currentNode.parentElement);
    return memo.empty;
  }
  // Closing the reading pane can hide the thread and leave its box in place.
  function threadGone(root) {
    return !root?.isConnected || !isShown(root) || Number(getComputedStyle(root).opacity) === 0 || paneIsEmpty();
  }
  // "View entire message" (view=lg) opens the email in its own page, sometimes inside a sandboxed frame that the
  // parent cannot read. That frame paints itself; a readable frame is painted by its parent.
  const isFullViewUrl = (search) => /[?&](view=lg|permmsgid=)/.test(search);
  function isFullMessageView() {
    const mail = /mail\.google\.com/i.test(location.hostname);
    if (window === window.top) return mail && isFullViewUrl(location.search);
    if ((!mail && location.hostname) || quiet(() => !!window.top.document)) return false;
    return (mail && isFullViewUrl(location.search)) || !document.querySelector('tr.zA, h2.hP, [role="main"]');
  }
  function watchFullMessageFrames() {
    if (!isFullMessageView()) return;
    document.querySelectorAll('iframe:not([data-ss-frame])').forEach((f) => {
      f.setAttribute('data-ss-frame', '1');
      f.addEventListener('load', kickScan);
    });
  }

  // ==== Messages in the open thread ====
  function isExpandedMsg(msg) {
    const body = msg?.querySelector('div.a3s, div.ii.gt');
    return !!body && isShown(body);
  }
  function isThreadMessageEl(n) {
    if (inInboxList(n)) return false;
    return n.matches('.h7, div.kv, .adn.ads') || !!n.querySelector('div.a3s, div.ii.gt, .iA.g6, span.gD, [email], tr.acZ');
  }
  function threadMessages(root) {
    const memo = memoTask().msgs;
    if (memo.has(root)) return memo.get(root);
    let out = [];
    root.querySelectorAll('.h7, div.kv, .adn.ads, .gs, [data-legacy-message-id], [data-message-id]').forEach((n) => {
      if (isThreadMessageEl(n) && !out[out.length - 1]?.contains(n)) out.push(n);
    });
    if (!out.length && (root === document.body || isFullMessageView())) out = [root];
    if (!out.length) out = uniq([...root.querySelectorAll('div.a3s')].filter((b) => !skipScanNode(b)).map((b) => b.closest('[data-message-id]') || b.parentElement));
    memo.set(root, out);
    return out;
  }
  function expandedMessages(root) {
    const all = threadMessages(root);
    const open = all.filter(isExpandedMsg);
    return open.length ? open : all.slice(-1);
  }
  const clampMsgDepth = (n) => Math.min(90, Math.max(10, Math.round(Number(n)) || 10));
  // The newest messages (a setting), plus any older one that is open.
  function threadMessageNodes(root) {
    const all = threadMessages(root);
    const from = all.length - clampMsgDepth(loadSettings().msgDepth);
    return all.filter((m, i) => (i >= from || isExpandedMsg(m)) && (!m.matches('.kv') || m.querySelector('.iA.g6, [email], span.gD')));
  }
  function msgInViewport(msg) {
    const r = msg.getBoundingClientRect();
    return r.bottom > -80 && r.top < window.innerHeight + 80 && r.height > 0;
  }
  // Read first: the newest open message, then the open ones on screen.
  function hotMessages(root) {
    const open = expandedMessages(root);
    return uniq(open.slice(-1).concat(open.filter(msgInViewport)));
  }
  const collapsedSnippetBox = (msg) => msg.querySelector('.iA.g6') || msg.querySelector('.g6');
  const collapsedSnippetText = (msg) => unquotedMessageText(collapsedSnippetBox(msg), 1200);
  // Everything that can have a bar: hot messages, open ones already read, collapsed ones that mention an MC or a rate.
  function threadScanMessages(root) {
    const open = expandedMessages(root).filter((m) => m.querySelector('.hwy-mc-wrap, .ss-intel-msg, [data-ss-scanned="1"]'));
    const closed = threadMessageNodes(root).filter((m) => {
      if (isExpandedMsg(m)) return false;
      const text = collapsedSnippetText(m);
      return m.querySelector('.hwy-mc-wrap, .ss-intel-msg, .ss-rate-wrap') || MC_TEST.test(text) || findRateMatches(text).length || bareRateInText(text) != null;
    });
    return uniq(hotMessages(root).concat(open, closed));
  }

  // ==== Who wrote it ====
  function messageFromAddr(msg) {
    const from = msg?.querySelector('span.gD[email], span[email].g2, [email].gD');
    const addr = from?.getAttribute('email') || from?.getAttribute('data-hovercard-id') || '';
    if (addr.includes('@')) return addr;
    const plain = msg?.querySelector('span.go')?.textContent || '';
    return plain.includes('@') ? plain : '';
  }
  // The carrier's address: the sender, else an address written in the email.
  function threadCarrierAddr(node) {
    const msg = messageRoot(node);
    if (!msg) return '';
    const box = messageBodyBox(msg);
    const links = [...box.querySelectorAll('a[href^="mailto:"]')];
    const href = (a) => a.getAttribute('href');
    const text = unquotedMessageText(box, 8000).match(new RegExp(EMAIL_RE, 'gi')) || [];
    return [messageFromAddr(msg), ...links.filter((a) => !inQuoted(a)).map(href), ...text, ...links.map(href)].map(normEmail).find((e) => e && !isSkipCarrierAddr(e)) || '';
  }
  function nonTeamRecipients(msg) {
    const from = normEmail(messageFromAddr(msg));
    const all = [...msg.querySelectorAll('.gE [email], .hb [email], span.g2[email], span.gD[email]')].map((n) => normEmail(n.getAttribute('email')));
    return uniq(all).filter((e) => e && e !== from && !isSkipCarrierAddr(e));
  }
  function firstQuotedBody(box) {
    const q = box.querySelector(':scope > .gmail_quote, :scope > .gmail_extra') || box.querySelector(QUOTE_SEL);
    return (q && [...q.children].find((k) => !k.matches('.gmail_attr') && k.matches('blockquote, .gmail_quote, .gmail_extra'))) || q;
  }
  // The address in "On Monday, Joe <joe@acme.com> wrote:" above the quote this node is in.
  function quoteAuthor(node) {
    for (let q = node?.closest('.gmail_quote, .gmail_extra, blockquote'); q; q = q.parentElement?.closest('.gmail_quote, .gmail_extra, blockquote')) {
      const above = q.tagName === 'BLOCKQUOTE' && [...(q.parentElement?.children || [])].filter((k) => k.matches('.gmail_attr') && k.compareDocumentPosition(q) & 4).pop();
      const attr = above || q.querySelector('.gmail_attr');
      const tagged = attr?.querySelector('a[href^="mailto:"], [email], [data-hovercard-id]');
      const e = (tagged && ['href', 'email', 'data-hovercard-id'].map((a) => normEmail(tagged.getAttribute(a))).find(Boolean)) || normEmail(attr?.textContent);
      if (e) return e;
    }
    return '';
  }

  // ==== Which MCs belong to a message ====
  let scanGen = 1;
  let msgMemo = new WeakMap();
  // Per message, until the next message is scanned.
  function memoMsg(msg, key, fn) {
    const rec = msgMemo.get(msg);
    const memo = rec?.gen === scanGen ? rec : { gen: scanGen };
    msgMemo.set(msg, memo);
    return (memo[key] = memo[key] || fn());
  }
  const wrapMcs = (wraps) => uniq(wraps.map((w) => w.getAttribute('data-hwy-mc'))).filter((mc) => mc && !shouldIgnore(mc));
  const wrapsIn = (n) => [...n.querySelectorAll('.hwy-mc-wrap[data-hwy-mc]')];
  const wrapIsQuoted = (w) => w.getAttribute('data-ss-quoted') === '1' || inQuoted(w);
  function ownMcs(msg) {
    if (!msg) return [];
    return memoMsg(msg, 'own', () => {
      const badges = wrapsIn(msg).filter((w) => !wrapIsQuoted(w) && !(w.closest('.iA.g6') && snippetMsgCutOff(msg, w.getAttribute('data-hwy-mc'))));
      const found = wrapMcs(badges);
      return found.length ? found : mcsInText(unquotedMessageText(messageBodyBox(msg))).filter((mc) => !snippetMsgCutOff(msg, mc));
    });
  }
  function quotedMcs(msg) {
    const found = wrapMcs(wrapsIn(msg).filter(wrapIsQuoted));
    return found.length ? found : mcsInText(unquotedMessageText(firstQuotedBody(messageBodyBox(msg)), 2500));
  }
  const firstQuoteAuthor = (msg) => {
    const who = quoteAuthor(messageBodyBox(msg).querySelector(QUOTE_SEL));
    return isSkipCarrierAddr(who) ? '' : who;
  };
  // A reply from your team belongs to the carrier it answers: quoted MC, quoted sender, or the recipients.
  function assignedMcsForTeamMessage(msg, tid) {
    const quoted = quotedMcs(msg);
    const byAuthor = quoted.length ? quoted : assignedMcsForAddr(firstQuoteAuthor(msg), tid);
    return byAuthor.length ? byAuthor : uniqMcs(nonTeamRecipients(msg).flatMap((e) => assignedMcsForAddr(e, tid)));
  }
  function uniqMcs(mcs) {
    return dropDotTwins(uniq(mcs || []).filter((mc) => mc && !shouldIgnore(mc)));
  }
  function barMcsForMessage(msg) {
    return memoMsg(msg, 'bar', () => {
      const from = messageFromAddr(msg);
      const tid = gmailThreadId(openThreadRoot() || msg);
      return uniqMcs(ownMcs(msg).concat(isSelfOrCoworkerAddr(from) ? assignedMcsForTeamMessage(msg, tid) : assignedMcsForAddr(from, tid).concat(quotedMcs(msg))));
    });
  }
  // Remember which MC each sender used, so their next email without an MC still gets a bar.
  let learnedAt = '';
  let learnedRoot = null;
  function learnMcsFromThread(root) {
    const tid = gmailThreadId(root);
    if (!tid || (learnedAt === scanGen && learnedRoot === root)) return;
    learnedAt = scanGen;
    learnedRoot = root;
    const wrote = {};
    const quoted = {};
    const add = (map, addr, mcs) => {
      const e = normEmail(addr);
      if (e && mcs.length && !isSkipCarrierAddr(e)) map[e] = uniq((map[e] || []).concat(mcs));
    };
    threadScanMessages(root).forEach((msg) => {
      const from = messageFromAddr(msg);
      const own = ownMcs(msg);
      const inQuote = quotedMcs(msg);
      const author = firstQuoteAuthor(msg);
      add(wrote, from, own);
      add(quoted, author, inQuote);
      if (!isSelfOrCoworkerAddr(from) || !wrapsIn(msg).some((w) => !wrapIsQuoted(w))) return;
      const to = nonTeamRecipients(msg);
      if (to.length === 1) add(wrote, to[0], own);
      else add(wrote, author, inQuote);
    });
    wrapsIn(root).filter(wrapIsQuoted).forEach((w) => add(quoted, quoteAuthor(w), [w.getAttribute('data-hwy-mc')]));
    Object.keys({ ...quoted, ...wrote }).forEach((e) => rememberAddrMc(e, wrote[e] || quoted[e], tid));
  }

  // ==== One record per MC on the page: { hwy, fg } ====
  const mcStore = {};
  function hwyPageUrl(mc) {
    const id = mcStore[mc]?.hwy?.id;
    return id ? 'https://highway.com/broker/carriers/' + enc(id) : SEARCH_URL + enc(mc);
  }
  const hwyNeedsRetry = (h) => !h || h.login || h.nocache || !h.assessment || lower(h.assessment).includes('lookup');
  // What another tab saved that this one lacks: a good record after our lookup failed, or more parts of it.
  function betterCachedHwy(mc, cur) {
    const hit = getCached(mc);
    if (!hit || hit === cur || hwyNeedsRetry(hit)) return null;
    if (hwyNeedsRetry(cur)) return hit;
    const merged = cacheNeedsHwyExtras(cur) ? mergeHwyParts(cur, hit) : cur;
    return merged.xd !== cur.xd ? merged : null;
  }
  function ensureMc(mc) {
    dropYesterday();
    const st = (mcStore[mc] = mcStore[mc] || { hwy: null, fg: null, _hwyGen: 0 });
    if (isPaused()) return st;
    if (srcOn('hwy')) {
      const better = st.hwy && !inflight[mc] && !hwyExtrasInflight[mc] && betterCachedHwy(mc, st.hwy);
      if (better) schedulePaintBar();
      st.hwy = better || st.hwy || getCached(mc);
      if (st.hwy?.id && !st.hwy.login && cacheNeedsHwyExtras(st.hwy)) loadHwyExtras(mc, st.hwy.id, st.hwy);
      // A failed lookup is tried again after two minutes.
      if (st._hwyDoneAt && !inflight[mc] && hwyNeedsRetry(st.hwy) && Date.now() - st._hwyDoneAt >= 120000) st._gotHwy = false;
      if (!st._gotHwy) runHwyLookup(mc, st);
    }
    if (srcOn('c411')) {
      st.fg = st.fg || getC411Cached(mc);
      if (!st._gotFg) {
        st._gotFg = true;
        lookupC411(mc).then((fg) => applyC411ToMc(mc, fg));
      }
    }
    return st;
  }
  function runHwyLookup(mc, st, force) {
    st._gotHwy = true;
    const gen = st._hwyGen;
    lookupMc(mc, force).then((info) => {
      st._hwyDoneAt = Date.now();
      // Superseded, or a failure when there already is a result.
      if (st._hwyGen !== gen || (info.nocache && st.hwy?.assessment && !st.hwy.login)) return;
      st.hwy = info;
      notifyMc(mc);
    });
  }
  function relookupHwy(mc) {
    const st = (mcStore[mc] = mcStore[mc] || { fg: null, _hwyGen: 0 });
    st._hwyGen++;
    st.hwy = null;
    notifyMc(mc);
    runHwyLookup(mc, st, true);
  }
  function openHighway(mc) {
    if (hwyNeedsRetry(mcStore[mc]?.hwy)) relookupHwy(mc);
    window.open(hwyPageUrl(mc), '_blank', 'noopener');
  }
  function adoptCachedHwySoon() {
    later('adopt', 1500, () => {
      if (document.hidden || isPaused() || !srcOn('hwy')) return;
      Object.keys(mcStore).forEach((mc) => {
        const st = mcStore[mc];
        const better = st.hwy && !inflight[mc] && !hwyExtrasInflight[mc] && betterCachedHwy(mc, st.hwy);
        if (!better) return;
        st.hwy = better;
        notifyMc(mc);
      });
    });
  }
  function notifyMc(mc) {
    if (isPaused() || !mcStore[mc]) return;
    unwrapDotTwins(mc);
    if (mc === lookupMcNum) paintMcLookupBar();
    schedulePaintBar();
  }
  // Highway says MC X has DOT D, and D was wrapped as an MC in the same email ("Acme 3456789 MC ... MC 123456").
  function unwrapDotTwins(mc) {
    const dot = normMc(mcStore[mc].hwy?.dot);
    if (!dot || dot === mc) return;
    const near = new RegExp('(^|[^0-9])0*' + mc + '(?![0-9])');
    (openThreadRoot() || document).querySelectorAll('.hwy-mc-wrap[data-hwy-mc="' + dot + '"]').forEach((w) => {
      if (near.test((messageRoot(w) || w.parentNode).textContent)) unwrapToText(w);
    });
  }
  // Forget carriers that are no longer on the page or tied to a sender.
  function pruneIdleMc(root) {
    const shown = root ? [threadSubjectIn(root), ...expandedMessages(root)].filter(Boolean).flatMap(wrapsIn).map((w) => w.getAttribute('data-hwy-mc')) : [];
    const keep = new Set(shown.concat(Object.values(loadAddrMcMap()).flatMap((r) => r.mcs || []), lookupMcNum));
    dropMcs(keep);
  }
  const dropMcs = (keep) => Object.keys(mcStore).forEach((mc) => keep.has(mc) || inflight[mc] || c411Inflight[mc] || hwyExtrasInflight[mc] || delete mcStore[mc]);
  // Results are kept for one day, also in a tab that stays open overnight.
  let storeDay = new Date().toDateString();
  function dropYesterday() {
    const day = new Date().toDateString();
    if (day === storeDay) return false;
    storeDay = day;
    dropMcs(new Set());
    Object.keys(safetyLogs).forEach((id) => delete safetyLogs[id]);
    return true;
  }

  // ==== Putting badges in, and taking them out ====
  function makeWrap(text, mc, opts) {
    const wrap = el('span', 'hwy-mc-wrap', null, { 'data-hwy-mc': mc });
    if (opts?.quoted) wrap.setAttribute('data-ss-quoted', '1');
    const a = bindHoverTip(el('span', 'hwy-mc-link', text), 'Copy MC');
    onTap(a, () => {
      clipText(copyMcText(mc));
      flashCopied(a, 'Copy MC');
    });
    wrap.append(a);
    ensureMc(mc);
    return wrap;
  }
  const dropNode = (n) => n && n.remove();
  // Compose and signatures are left exactly as they are.
  function unwrapToText(n) {
    if (inComposeOrSignature(n)) return;
    n.replaceWith(n.textContent);
    forgetText();
  }
  const TEXT_WRAPS = '.hwy-mc-wrap, .ss-rate-wrap, mark.ss-eq-hi';
  const allBars = () => [...document.querySelectorAll('.ss-intel-msg')].filter((b) => !b.closest('#ss-intel-bar, #ss-hwy-c411-panel'));
  function dropEmailBars() {
    allBars().forEach(dropNode);
    document.querySelectorAll('tr.ss-intel-tr, .ss-intel-host').forEach((h) => h.querySelector('.ss-intel-msg') || h.remove());
  }
  function dropSumBar() {
    dropNode(document.getElementById('ss-intel-bar'));
    if (sumGeo.box) sumGeo.box.style.borderTop = '';
    sumGeo.root = sumGeo.box = null;
  }
  function dropAllBars() {
    dropSumBar();
    dropEmailBars();
  }
  // Paused: put every email back the way it was.
  function unwrapGmailUi() {
    hideFastTip();
    hideEquipHi();
    hideSsCallout();
    dropAllBars();
    document.querySelectorAll(TEXT_WRAPS).forEach(unwrapToText);
    document.querySelectorAll('[data-ss-scanned]').forEach((n) => n.removeAttribute('data-ss-scanned'));
  }
  // Gmail sometimes copies our badges somewhere else (another pane, a pop-up): clean those up.
  function sweepStrayUi() {
    document.querySelectorAll(TEXT_WRAPS + ', .ss-intel-msg, .ss-intel-card, tr.ss-intel-tr, .ss-intel-host').forEach((n) => {
      if (isIntendedMailSurface(n) || inComposeOrSignature(n)) return;
      if (n.matches(TEXT_WRAPS)) unwrapToText(n);
      else n.remove();
    });
  }

  // ==== When to scan and paint. One pending timer per job; scrolling comes first. ====
  const timers = {};
  function later(job, ms, fn) {
    if (timers[job]) return;
    timers[job] = setTimeout(() => {
      delete timers[job];
      fn();
    }, ms);
  }
  function stopTimers(...jobs) {
    jobs.forEach((job) => {
      clearTimeout(timers[job]);
      delete timers[job];
    });
  }
  const SCROLL_QUIET_MS = 640;
  let lastScrollAt = 0;
  let scanAfterScroll = false;
  const scrollBusy = () => Date.now() - lastScrollAt < SCROLL_QUIET_MS;
  function noteScroll() {
    lastScrollAt = Date.now();
    scanAfterScroll = true;
    later('scroll', SCROLL_QUIET_MS + 20, flushScroll);
  }
  function flushScroll() {
    if (scrollBusy()) return later('scroll', SCROLL_QUIET_MS + 20 - (Date.now() - lastScrollAt), flushScroll);
    if (!scanAfterScroll || isPaused() || document.hidden) return;
    scanAfterScroll = false;
    schedule();
    drainSoon();
    schedulePaintBar();
  }
  const holdForScroll = () => scrollBusy() && (scanAfterScroll = true);
  let lastBarPaintAt = 0;
  // Bursts of results are painted together; the first one right away. A hidden tab repaints when shown again.
  function schedulePaintBar() {
    if (isPaused() || document.hidden || holdForScroll()) return;
    later('paint', Date.now() - lastBarPaintAt < 240 ? 180 : 16, () => {
      if (document.hidden || isPaused()) return;
      lastBarPaintAt = Date.now();
      paintBar();
    });
  }
  function schedule() {
    if (isPaused()) return injectSettingsBtn();
    later('scan', 420, () => holdForScroll() || scanNow());
  }
  function kickScan() {
    if (isPaused()) return injectSettingsBtn();
    stopTimers('scan');
    scanNow();
    // Gmail can fill the email in later.
    [900, 2200].forEach((ms) => later('retry' + ms, ms, () => !isPaused() && openMailUnread() && schedule()));
  }
  // After opening, closing or expanding a message: read the open ones again.
  function kickExpandScan() {
    stopTimers('expand');
    later('expand', 350, () => {
      const root = !isPaused() && openThreadRoot();
      if (!root) return;
      expandedMessages(root).forEach((m) => {
        m.removeAttribute('data-ss-scanned');
        enqueue(m, true);
      });
    });
  }
  // An open message has an MC in its text but no badge yet.
  function openMailUnread() {
    const root = openThreadRoot();
    return !!root && hotMessages(root).some((m) => !m.querySelector('.hwy-mc-wrap, .ss-intel-msg') && mcsInText(unquotedMessageText(messageBodyBox(m))).length);
  }

  // ==== Scanning ====
  // The message bodies to read in one message.
  function scanScopes(msg) {
    const bodies = [...msg.querySelectorAll('div.a3s, div.ii.gt')].filter((b) => !b.querySelector('div.a3s') && isShown(b));
    if (isFullMessageView() && !msg.querySelector('div.a3s, div.ii.gt, .iA.g6')) return [msg];
    const snip = !isExpandedMsg(msg) && collapsedSnippetBox(msg);
    const scopes = bodies.concat(snip || []).filter((n) => !skipScanNode(n) && !n.closest('.ss-intel-msg'));
    if (!scopes.length && MC_TEST.test(unquotedMessageText(messageBodyBox(msg)))) return [messageBodyBox(msg)];
    return uniq(scopes.flatMap((n) => [n, firstQuotedBody(n)]).filter(Boolean));
  }
  function processOneMessage(msg) {
    if (skipScanNode(msg)) return;
    const scopes = scanScopes(msg);
    scopes.forEach(processScope);
    scopes.forEach(wrapRatesInScope);
    msg.setAttribute('data-ss-scanned', '1');
    scanGen++;
  }
  // The first two messages are read at once, the rest four at a time in between.
  let idleQueue = [];
  let unpainted = 0;
  function enqueue(msg, front) {
    if (!msg.isConnected || (!front && msg.getAttribute('data-ss-scanned') === '1') || idleQueue.includes(msg)) return;
    if (front) idleQueue.unshift(msg);
    else idleQueue.push(msg);
    drainSoon();
  }
  function drainSoon() {
    if (!isPaused() && !document.hidden && idleQueue.length && !holdForScroll()) later('drain', 90, drainQueue);
  }
  function drainQueue() {
    if (isPaused()) return (idleQueue = []);
    if (document.hidden || holdForScroll()) return;
    obs.disconnect();
    for (let n = 0; n < 4 && idleQueue.length; ) {
      const m = idleQueue.shift();
      if (!m.isConnected || m.getAttribute('data-ss-scanned') === '1') continue;
      quiet(() => processOneMessage(m));
      n++;
      unpainted++;
    }
    armObserver();
    if (unpainted && (!idleQueue.length || unpainted >= 12)) {
      unpainted = 0;
      applyUiMode();
    }
    drainSoon();
  }
  let rescans = 0;
  function scanNow() {
    bumpCutEpoch();
    obs.disconnect();
    quiet(() => {
      if (isPaused()) return unwrapGmailUi();
      watchFullMessageFrames();
      const root = openThreadRoot();
      if (root) {
        const subj = threadSubjectIn(root);
        if (subj && !skipScanNode(subj)) {
          processScope(subj);
          wrapRatesInScope(subj);
        }
        const hot = hotMessages(root);
        hot.slice(0, 2).forEach(processOneMessage);
        hot.slice(2).forEach((m) => enqueue(m, true));
        threadMessageNodes(root).forEach((m) => hot.includes(m) || enqueue(m));
        applyUiMode();
      } else dropAllBars();
      pruneIdleMc(root);
      sweepStrayUi();
    });
    injectSettingsBtn();
    maybeShowCallout();
    armObserver();
    if (eqHiState) paintEquipHi();
    rescans = !isPaused() && rescans < 2 && openMailUnread() ? rescans + 1 : 0;
    if (rescans) schedule();
  }

  // ==== Watching Gmail ====
  const NEW_MAIL = '.h7, .adn, .gs, div.a3s, div.ii.gt, div.kv, .kQ, h2.hP, [data-legacy-message-id]';
  // Text that can hold an MC or a rate.
  const MAIL_HINT = /MC|M\.\s?C|\u041c\u0421|motor\s+carrier|\$\s*\d|\d\s*k\b|\brate\b|\d\s*(?:usd|dollars|all.?in)\b/i;
  const isEl = (n) => n.nodeType === 1;
  const isOurs = (n) => isEl(n) && !!n.closest(OWN_FIXED + ', ' + OWN_INLINE);
  const hasMail = (n) => isEl(n) && (n.matches(NEW_MAIL) || !!n.querySelector(NEW_MAIL));
  const openState = (cls) => ['kv', 'kQ', 'h7'].map((c) => new RegExp('\\b' + c + '\\b').test(cls || '')).join();
  // A message was opened, closed or added.
  function isExpandChange(m) {
    if (m.attributeName === 'class') return openState(m.oldValue) !== openState(m.target.className);
    if (m.attributeName === 'aria-expanded') return m.oldValue !== m.target.getAttribute('aria-expanded');
    return [...m.addedNodes].some((n) => isEl(n) && !isOurs(n) && !isOffTargetSurface(n) && n.matches(NEW_MAIL));
  }
  function needsScan(m) {
    if (m.type === 'attributes') return m.attributeName === 'aria-hidden' && !!m.target.closest(MAIL_SEL);
    const added = [...m.addedNodes].filter((n) => !isOurs(n) && !(isEl(n) && skipScanNode(n)));
    const hits = added.filter((n) => hasMail(n) || MAIL_HINT.test(n.textContent.slice(0, 500)));
    hits.forEach((n) => messageRoot(isEl(n) ? n : n.parentElement)?.removeAttribute('data-ss-scanned'));
    return hits.length > 0 || [...m.removedNodes].some((n) => isEl(n) && !isOurs(n) && (hasMail(n) || n.childElementCount > 15));
  }
  // The thread was closed: the summary bar sits on top of Gmail, so it has to be removed at once.
  function dropBarsIfThreadClosed() {
    if (isFullMessageView() || (!document.getElementById('ss-intel-bar') && !allBars().length)) return false;
    if (!(sumGeo.root && threadGone(sumGeo.root)) && !paneIsEmpty()) return false;
    dropAllBars();
    return true;
  }
  const obs = new MutationObserver((muts) => {
    if (isPaused()) return injectSettingsBtn();
    const real = muts.filter((m) => !m.target.isContentEditable && !isOurs(m.target));
    if (!real.length || dropBarsIfThreadClosed()) return;
    if (real.some((m) => [...m.addedNodes].some((n) => isEl(n) && (n.matches('iframe') || n.querySelector('iframe'))))) return kickScan();
    const mail = real.filter((m) => !isOffTargetSurface(m.target));
    if (!mail.length || holdForScroll()) return;
    if (mail.some(isExpandChange)) kickExpandScan();
    else if (mail.some(needsScan)) schedule();
  });
  function armObserver() {
    obs.disconnect();
    if (document.hidden) return;
    if (isPaused()) return obs.observe(document.getElementById('ss-hwy-c411-set-wrap')?.parentElement || document.querySelector('[role="banner"]') || document.body, { childList: true });
    const thread = openThreadRoot();
    const main = document.querySelector('[role="main"]');
    if (!thread) return obs.observe(main || document.body, { childList: true, subtree: true });
    const pane = thread.closest('.nH.bkK') || (main?.contains(thread) ? main : thread);
    obs.observe(pane, { childList: true, subtree: true, attributeFilter: ['class', 'style', 'hidden', 'aria-expanded', 'aria-hidden'], attributeOldValue: true });
  }
  // A click on a collapsed message, "Expand all" or "Show trimmed content".
  function clickExpands(target) {
    const n = target.nodeType === 1 ? target : target.parentElement;
    if (!n || n.closest('tr.zA, a[href], ' + OWN_FIXED + ', ' + OWN_INLINE)) return false;
    if (n.closest('div.kv, .kQ')) return true;
    const btn = n.closest('button, [role="button"], [role="menuitem"], [aria-label], [data-tooltip]');
    const label = btn && [btn.getAttribute('aria-label'), btn.getAttribute('data-tooltip'), squash(btn.textContent).slice(0, 40)].join(' ');
    return /expand all|collapse all|show trimmed/i.test(label || '');
  }
  function applyPausedState() {
    syncModeClass();
    syncMcBadge();
    const label = isPaused() ? 'Carrier check is paused. Open settings to turn it back on.' : 'Highway and Carrier411 badge settings';
    document.getElementById('ss-hwy-c411-set-btn')?.setAttribute('aria-label', label);
    if (!isPaused()) {
      kickScan();
      return setTimeout(kickScan, 280);
    }
    stopTimers(...Object.keys(timers));
    idleQueue = [];
    scanNow();
  }

  // ==== A cut-off preview: "MC 1234..." in a collapsed message whose full number is longer ====
  let cutFull = null;
  let cutMemo = {};
  function bumpCutEpoch() {
    cutFull = null;
    cutMemo = {};
  }
  function expandedMcList() {
    if (cutFull) return cutFull;
    const bodies = [...(openThreadRoot()?.querySelectorAll('div.a3s') || [])].filter(isShown);
    const inBody = (b) => mcsInText(unquotedMessageText(b)).concat(wrapsIn(b).filter((w) => !inQuoted(w)).map((w) => w.getAttribute('data-hwy-mc')));
    return (cutFull = { full: loadIgnoreList().concat(bodies.flatMap(inBody)), sawExpanded: bodies.length > 0 });
  }
  function snippetIsCutOff(sb, mc) {
    if (!sb || !mc) return false;
    const t = sb.textContent;
    const key = mc + '\n' + t;
    if (key in cutMemo) return cutMemo[key];
    const at = t.lastIndexOf(mc);
    const atEnd = at >= 0 && /^[\s\u2026.]*$/.test(t.slice(at + mc.length));
    // No open email yet: hold the preview's MC until the full number can be checked.
    const info = atEnd && expandedMcList();
    return (cutMemo[key] = atEnd && (!info.sawExpanded || info.full.some((f) => f.length > mc.length && f.startsWith(mc))));
  }
  const snippetMsgCutOff = (msg, mc) => !isExpandedMsg(msg) && snippetIsCutOff(msg.querySelector('.iA.g6'), mc);
  const threadCutSnippetMc = (mc) => [...(openThreadRoot()?.querySelectorAll('.iA.g6') || [])].some((sb) => !isExpandedMsg(messageRoot(sb)) && snippetIsCutOff(sb, mc));

  // ==== Reading email text, and linking what is found in it ====
  var SKIP_WALK = /gmail_quote|gmail_extra|gmail_attr|(?:^|\s)adL(?:\s|$)/;
  var SS_BLOCK_TAGS = /^(ADDRESS|ARTICLE|ASIDE|BLOCKQUOTE|BR|CENTER|DD|DIV|DL|DT|FIELDSET|FIGCAPTION|FIGURE|FOOTER|FORM|H[1-6]|HEADER|HR|LI|MAIN|OL|P|PRE|SECTION|TABLE|TD|TH|TR|UL)$/;
  // Never read: the inbox list, our own UI, and anything the user types in.
  var SKIP_READ =
    'tr.zA, .hwy-mc-wrap, .ss-rate-wrap, .ss-intel-msg, #ss-intel-bar, #ss-hwy-c411-panel, #ss-ss-callout, .ss-fast-tip, mark.ss-eq-hi, ' +
    '[contenteditable="true"], [g_editable="true"], [role="dialog"], [role="search"], #compose-dialog, #reply-editor';
  var LINE = '\u2028';
  var WALL = '\u0000';
  // ---- One reader for all email text. Returns the text as you see it, plus where each piece sits in the page.
  // Inline tags join ("<b>MC</b> 12<i>34</i>56" reads "MC 123456"), blocks and <br> become LINE, skipped parts become
  // WALL (nothing matches across them), zero-width characters are dropped.
  function readPage(root, max) {
    const page = { text: '', segs: [] };
    if (!root || (root.closest && root.closest(SKIP_READ))) return page;
    const strict = !inOpenThreadMail(root);
    let gap = '';
    (function walk(node) {
      if (page.text.length >= (max || Infinity)) return;
      if (node.nodeType === 3) {
        if (!node.nodeValue || (strict && isOffTargetSurface(node.parentElement))) return;
        if (page.text) page.text += gap;
        gap = '';
        node.nodeValue.replace(/[^\u200b\u200c\u200d\u2060\ufeff]+/g, (part, off) => {
          // Digits from two tags that are too long for one MC are two numbers (an MC, then a rate).
          const head = /^[0-9]+/.exec(part);
          const tail = head && /[0-9]+$/.exec(page.text.slice(-9));
          if (tail && (tail[0] + head[0]).length > 8) page.text += ' ';
          page.segs.push({ at: page.text.length, node, off });
          page.text += part;
        });
        return;
      }
      if (node.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(node.tagName)) return;
      if (node.isContentEditable || (node !== root && (SKIP_WALK.test(node.className) || node.matches(SKIP_READ)))) {
        gap = WALL;
        return;
      }
      const block = SS_BLOCK_TAGS.test(node.tagName);
      if (block) gap = gap || LINE;
      node.childNodes.forEach(walk);
      if (block) gap = gap || LINE;
    })(root);
    return page;
  }
  function pagePoint(page, pos) {
    const seg = page.segs.findLast((g) => g.at <= pos);
    return [seg.node, seg.off + pos - seg.at];
  }
  // Turn one hit into a clickable MC, keeping the email's own styling. When "MC" and the number sit in separate
  // blocks (table cells), only the number is wrapped.
  function wrapMc(page, h, quoted) {
    const from = page.text.slice(h.start, h.digitStart).includes(LINE) ? h.digitStart : h.start;
    const to = page.text.slice(h.digitEnd, h.end).includes(LINE) ? h.digitEnd : h.end;
    try {
      const range = document.createRange();
      range.setStart(...pagePoint(page, from));
      const [node, off] = pagePoint(page, to - 1);
      range.setEnd(node, off + 1);
      const wrap = makeWrap('', h.mc, { quoted });
      wrap.firstChild.appendChild(range.extractContents());
      range.insertNode(wrap);
      forgetText();
    } catch (eW) {}
  }
  function collectTextNodes(root) {
    return [...new Set(readPage(root).segs.map((g) => g.node))];
  }
  // Replace hits inside one text node with elements built by make(hit, text).
  function wrapHits(node, hits, make) {
    const text = node.nodeValue;
    const parts = [];
    let last = 0;
    hits.forEach((h) => {
      parts.push(text.slice(last, h.start), make(h, text.slice(h.start, h.end)));
      last = h.end;
    });
    if (!hits.length) return;
    node.replaceWith(...parts.concat(text.slice(last)).filter((p) => p !== ''));
    forgetText();
  }
  var scanMemo = new Set();
  function scanMemoKey(root, raw) {
    const host = root.closest('[data-message-id],[data-legacy-message-id]');
    const id = host && (host.getAttribute('data-message-id') || host.getAttribute('data-legacy-message-id'));
    return id ? id + '|' + raw.length : '';
  }
  function processScope(root) {
    if (skipScanNode(root)) return;
    const hasWrap = () => !!root.querySelector('.hwy-mc-wrap');
    const done = () => root.setAttribute('data-ss-scanned', '1');
    const wrapped = hasWrap();
    if (wrapped && root.getAttribute('data-ss-scanned') === '1') return;
    const raw = root.textContent;
    const memoKey = wrapped ? '' : scanMemoKey(root, raw);
    if (memoKey && scanMemo.has(memoKey)) return done();
    const page = readPage(root);
    const quoted = inQuoted(root);
    const scope = raw.slice(0, 20000);
    const snip = root.closest('.iA.g6');
    // Right to left, so earlier positions stay valid.
    findMcMatches(page.text)
      .filter((h) => !dotTwinIn(h.mc, scope) && !(snip && snippetIsCutOff(snip, h.mc)))
      .reverse()
      .forEach((h) => wrapMc(page, h, quoted));
    maybeWrapBareMcReply(root);
    const maybeMc = MC_TEST.test(raw.slice(0, 8000));
    if (maybeMc && !hasWrap()) return;
    done();
    if (memoKey && !maybeMc && !hasWrap()) {
      scanMemo.add(memoKey);
      if (scanMemo.size > 400) scanMemo.delete(scanMemo.values().next().value);
    }
  }
  // An email's own text (quoted text skipped). Read once per task, until we change the email ourselves.
  function unquotedMessageText(a3s, max = 16000) {
    const memo = memoTask().text;
    const seen = memo.get(a3s) || {};
    memo.set(a3s, seen);
    return (seen[max] = seen[max] ?? readPage(a3s, max).text.replace(/[\u0000\u2028]/g, '\n'));
  }
  const forgetText = () => memoTask().text.clear();
  // Did the message just before this one ask for an MC?
  function nearbyAskedMc(a3s) {
    let n = a3s.closest('.h7, .adn')?.previousElementSibling;
    while (n && !n.matches('.h7, .adn') && !n.querySelector('div.a3s')) n = n.previousElementSibling;
    return !!n && MC_ASK.test(unquotedMessageText(n, 1500));
  }
  // A reply that is only a number ("123456") right after someone asked for the MC.
  function maybeWrapBareMcReply(root) {
    const a3s = root.closest('div.a3s');
    if (!a3s || a3s.querySelector('.hwy-mc-wrap')) return;
    const page = readPage(a3s);
    const m = page.text.replace(/\u0000/g, ' ').match(BARE_MC_REPLY);
    const mc = m && normMc(m[1]);
    if (!mc || shouldIgnore(mc) || !nearbyAskedMc(a3s)) return;
    const start = page.text.indexOf(m[1]);
    const end = start + m[1].length;
    wrapMc(page, { start, end, digitStart: start, digitEnd: end, mc }, false);
  }

  // ==== Rates in an email: "$1,500", "1500$", "2k" ====
  function parseRateNum(raw, isK) {
    const n = Number(String(raw).replace(/,/g, '')) * (isK ? 1000 : 1);
    return n >= 100 && n < 50000 ? Math.round(n) : null;
  }
  // An email that is only a number ("1500").
  function bareRateInText(s) {
    const t = squash(s);
    const m = t.length <= 80 && t.match(BARE_RATE_REPLY);
    return m ? parseRateNum(m[1]) : null;
  }
  function parseDollarBody(body) {
    const t = body.replace(/[\s$]/g, '');
    if (/^\d{1,3}(\.\d{3})+$/.test(t)) return parseRateNum(t.replace(/\./g, ''));
    const m = t.match(/^(\d{1,3}(?:,\d{3})+|\d{3,8})(?:\.\d{1,2})?$/);
    return m ? parseRateNum(m[1]) : null;
  }
  // Weights, distances, cargo value, insurance amounts and add-ons (detention, layover, TONU ...) are not rates.
  const ADD_ON = '(?:detention|layover|lumper|tonu|tarp(?:s|ing)?|stop[\\s-]?offs?|(?:(?:extra|additional|each|per)\\s+)+(?:stop|drop|pick)(?:[\\s-]?up)?)';
  const ADD_ON_BEFORE = new RegExp('\\b' + ADD_ON + '(?:\\s+(?:fee|pay|charge|is|of|at|for|up\\s+to|reimburs\\w*))*\\s*[:=-]?\\s*$', 'i');
  const ADD_ON_AFTER = new RegExp('^\\s*(?:(?:/|per|an?)\\s*(?:hr|hour|day)\\b|(?:for\\s+)?(?:an?\\s+)?' + ADD_ON + '\\b(?!\\s*[:=-]?\\s*\\$?\\d))', 'i');
  function notARate(s, start, end, n) {
    const pre = s.slice(Math.max(0, start - 70), start).replace(/\s+/g, ' ');
    const post = s.slice(end, end + 36);
    return (
      /^\s*(?:lbs?|pounds?|kgs?|kilos?|mi(?:les?)?|kms?)\b|^\s*(?:coverage|deductible|insurance|liability|limit)\b/i.test(post) ||
      /\b(?:trailer|cargo|equipment|declared|insured|unit|load)?\s*value\s*(?:is|of|:|=)?\s*$|\b(?:worth|valued\s+at)\s*$|\b(?:insurance|insured|coverage|deductible|bipd|motor\s+truck\s+cargo)\b\s*$/i.test(pre) ||
      (n <= 600 && !/\brate\W*$/i.test(pre) && (ADD_ON_BEFORE.test(pre) || ADD_ON_AFTER.test(post)))
    );
  }
  function findRateMatches(text) {
    const s = String(text || '');
    const out = [];
    const take = (re, read) => {
      for (const m of s.matchAll(re)) {
        const [start, end, n] = [m.index, m.index + m[0].length, read(m)];
        if (n != null && !notARate(s, start, end, n) && !out.some((o) => end > o.start && start < o.end)) out.push({ start, end, n });
      }
    };
    // "$100k" is cargo coverage, and in "MC 123456 $1,900" the $ belongs to the second number.
    take(/\$\s*(\d{1,3}(?:[.,]\d{3})+|\d{3,8})(?:\.\d{1,2})?(?!\d*\s?k\b)|(\d{1,3}(?:[.,]\d{3})+|\d{3,8})(?:\.\d{1,2})?\s*\$(?!\d)/gi, (m) => parseDollarBody(m[0]));
    take(/(?<!\d[.,]?)\$?\s*([1-9]\d?(?:\.\d{1,2})?)\s*k(?:\s*\$)?(?![A-Za-z])/gi, (m) => parseRateNum(m[1], true));
    // No dollar sign, but the words say it: "2500 all in", "2500 USD", "rate 2500". A year is not a rate.
    take(/(?<![\d$.,/-])(?!20[23]\d\b)((?:\d{1,2},\d{3}|[1-9]\d{2,4})(?:\.\d{2})?)(?=\s*(?:usd|dollars?|bucks|all[\s-]?in)\b)/gi, (m) => parseRateNum(m[1]));
    take(/(?<=(?:\brates?(?:\s+(?:is|of|would\s+be))?|\busd|\ball[\s-]?in(?:\s+(?:is|for|at))?)\s*[:=-]?\s*)(?<![\d$.,/-])(?!20[23]\d\b)((?:\d{1,2},\d{3}|[1-9]\d{2,3})(?:\.\d{2})?)(?![\d,.:/-]*\d|\s*(?:k|%|x|mi|miles?|lbs?|pounds?|hrs?|hours?)\b)/gi, (m) => parseRateNum(m[1]));
    return out.sort((a, b) => a.start - b.start);
  }
  // The MC a rate belongs to: the email's own MC, the sender's, or the only one in the thread.
  function mcForRates(root) {
    const msg = messageRoot(root);
    const box = msg || root;
    const from = normEmail(messageFromAddr(box));
    const tid = gmailThreadId(openThreadRoot() || box);
    const mine = ownMcs(box)[0] || (isSelfOrCoworkerAddr(from) ? assignedMcsForTeamMessage(box, tid) : assignedMcsForAddr(from, tid))[0];
    if (mine) return mine;
    const cards = (n) => [...n.querySelectorAll('.ss-intel-card[data-ss-mc]')];
    const mcOf = (c) => c.getAttribute('data-ss-mc');
    if (msg && cards(msg).length) return mcOf(cards(msg)[0]);
    const thread = openThreadRoot();
    if ((msg && !from) || !thread?.contains(root)) return '';
    const mcs = uniq(cards(thread).filter((c) => !from || normEmail(messageFromAddr(messageRoot(c))) === from).map(mcOf));
    return mcs.length === 1 ? mcs[0] : '';
  }
  // Rates your own team wrote are not the carrier's bid.
  function isTeamRate(node, teamMsg) {
    const n = node.parentElement;
    if (n.closest('.gmail_attr')) return true;
    const who = n.closest(QUOTE_SEL) && quoteAuthor(n);
    return who ? isSelfOrCoworkerAddr(who) : teamMsg;
  }
  function wrapRatesInScope(root) {
    if (skipScanNode(root)) return;
    const nodes = collectTextNodes(root).filter((n) => /\$|\d\s*k\b|\brate|\busd\b|\bdollars?\b|\bbucks\b|\ball.?in\b/i.test(n.nodeValue));
    const mc = nodes.length && mcForRates(root);
    if (!mc) return;
    const teamMsg = isSelfOrCoworkerAddr(messageFromAddr(messageRoot(root) || root));
    nodes.filter((n) => !isTeamRate(n, teamMsg)).forEach((n) =>
      wrapHits(n, findRateMatches(n.nodeValue), (h, text) => {
        const w = bindHoverTip(el('span', 'ss-rate-wrap', text, { 'data-ss-rate': h.n, 'data-ss-rate-mc': mc }), 'Copy MC + Rate');
        return onTap(w, () => {
          clipText(copyMcRateText(mc, h.n));
          flashCopied(w, 'Copy MC + Rate');
        });
      })
    );
  }
  // Messages whose MC only became known after they were read.
  function wrapRatesInOpenThread(root) {
    const msgs = threadScanMessages(root);
    const subj = threadSubjectIn(root);
    if (subj && !skipScanNode(subj)) wrapRatesInScope(subj);
    msgs.forEach((msg) => scanScopes(msg).filter((n) => !inQuoted(n)).forEach(wrapRatesInScope));
  }
  // The last rate the sender wrote in a message.
  function latestRateInMessage(msg) {
    const text = isExpandedMsg(msg) ? unquotedMessageText(messageBodyBox(msg)) : collapsedSnippetText(msg);
    const written = findRateMatches(text).pop()?.n ?? bareRateInText(text);
    if (written != null) return written;
    const wraps = [...msg.querySelectorAll('.ss-rate-wrap[data-ss-rate]')].filter((w) => !inQuoted(w));
    return wraps.length ? Number(wraps.pop().getAttribute('data-ss-rate')) : null;
  }
  // Newest rate per outside sender.
  function senderRateMap(root) {
    const map = {};
    threadMessageNodes(root).forEach((msg) => {
      const from = normEmail(messageFromAddr(msg));
      const rate = isSkipCarrierAddr(from) ? null : latestRateInMessage(msg);
      if (rate != null) map[from] = rate;
    });
    return map;
  }
  function rateForBarMessage(msg, rateMap) {
    const own = latestRateInMessage(msg);
    if (own != null) return own;
    const from = normEmail(messageFromAddr(msg));
    const subject = findRateMatches(threadSubjectEl()?.textContent)[0]?.n ?? null;
    if (!isSelfOrCoworkerAddr(from)) return subject ?? rateMap[from] ?? null;
    const to = nonTeamRecipients(msg);
    return (to.length === 1 ? rateMap[to[0]] : null) ?? subject;
  }

  // ==== Icons and small buttons ====
  function svg(size, attrs, shapes) {
    const make = (name, a) => {
      const n = document.createElementNS('http://www.w3.org/2000/svg', name);
      Object.entries(a).forEach(([k, v]) => n.setAttribute(k, v));
      return n;
    };
    const root = make('svg', { viewBox: '0 0 ' + size + ' ' + size, ...attrs });
    shapes.forEach(([name, a, inner]) => {
      const n = make(name, a);
      if (inner) n.append(make(...inner));
      root.append(n);
    });
    return root;
  }
  const LINE_ICON = { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const mailIcoEl = () =>
    svg(24, { width: '16', height: '16', class: 'ss-fail-mail-ico' }, [
      ['g', { transform: 'translate(1.4,3) scale(0.0414)' }, ['path', {
        fill: '#fff', stroke: '#9B1B30', 'stroke-width': '22', 'stroke-linejoin': 'round',
        d: 'M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4c0-26.5-21.5-48-48-48H48zM0 176V384c0 35.3 28.7 64 64 64H448c35.3 0 64-28.7 64-64V176L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z'
      }]]
    ]);
  const pauseIconSvg = () =>
    svg(12, { width: '12', height: '12', 'aria-hidden': 'true' }, [
      ['circle', { cx: '6', cy: '6', r: '5.5', fill: '#FEF08A', stroke: '#CA8A04', 'stroke-width': '1' }],
      ...['3.9', '6.6'].map((x) => ['rect', { x, y: '3.4', width: '1.5', height: '5.2', rx: '0.5', fill: '#713F12' }])
    ]);
  // A copy button. getText is read on click.
  function copyBtn(tip, getText) {
    const b = bindHoverTip(el('button', 'ss-copy-btn', null, { type: 'button', 'aria-label': tip }), tip);
    b.append(svg(24, { width: '14', height: '14', ...LINE_ICON }, [['rect', { x: '8', y: '8', width: '13', height: '13', rx: '2' }], ['path', { d: 'M16 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2' }]]));
    return onTap(b, () => {
      clipText(getText());
      b.classList.add('ss-copied');
      flashCopied(b, tip);
      setTimeout(() => b.classList.remove('ss-copied'), 1400);
    });
  }
  function minimizeBtn() {
    const tip = 'Pauses Carrier Vetting';
    const b = bindHoverTip(el('span', 'ss-intel-min ss-pause-btn', null, { role: 'button', tabindex: '0', 'aria-label': tip }), tip);
    b.append(pauseIconSvg());
    const stop = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
    };
    b.addEventListener('mousedown', stop);
    b.addEventListener('mouseup', stop);
    b.addEventListener('keydown', (ev) => (ev.key === 'Enter' || ev.key === ' ' ? b.click() : ev.stopPropagation()));
    return onTap(b, () => {
      hideFastTip();
      setRunPaused(true);
    });
  }

  // ==== "Fail" pill: open a reply that says the carrier does not pass Highway ====
  const COMPOSE_BOX =
    'div[aria-label="Message Body"], div[aria-label="Message body"], div.Am.Al[contenteditable="true"], div.editable[contenteditable="true"], div[contenteditable="true"][g_editable="true"]';
  let failMsg = null;
  let failTimer = 0;
  function stopFail() {
    clearTimeout(failTimer);
    failMsg = null;
  }
  // A click somewhere else while the reply is still loading: you moved on.
  document.addEventListener('mousedown', (ev) => failMsg && ev.isTrusted && !failMsg.contains(ev.target) && !isOurs(ev.target) && stopFail(), true);
  // The reply buttons of the last email: the one at its top, then the ones under it (bkI is Reply all, bkH is Reply).
  // Gmail has a Reply all only when more people are on the email, and then that is the one to use.
  function lastReplyButtons(msg) {
    const onTop = (re) => [...(msg?.querySelectorAll('[aria-label]') || [])].filter((n) => re.test(squash(n.getAttribute('aria-label')))).pop();
    const under = (cls) => [...document.querySelectorAll('.ams.' + cls)].filter(isShown).pop();
    const all = [onTop(/^reply (?:to )?all$/i), under('bkI')].filter(Boolean);
    return all.length ? all : [onTop(/^reply$/i), under('bkH')].filter(Boolean);
  }
  function openHwyFailDraft() {
    const root = openThreadRoot();
    const msg = root && threadMessages(root).at(-1);
    const btns = lastReplyButtons(msg);
    if (!btns.length || (failMsg && failMsg === msg)) return;
    stopFail();
    failMsg = msg;
    // Whatever is open now is somebody else's draft.
    const old = new Set(document.querySelectorAll(COMPOSE_BOX));
    pressReply(btns.shift());
    fillFailReply(old, 0, btns.pop());
  }
  // No "view: window" in these events: in Tampermonkey window is not the real one, and the browser refuses it.
  function pressReply(btn) {
    btn.focus();
    ['mousedown', 'mouseup'].forEach((t) => btn.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, button: 0 })));
    btn.click();
  }
  // Nothing typed in it yet (a saved draft has text), and not a new email (that one has an empty subject).
  function isBlankReply(box) {
    const own = box.cloneNode(true);
    own.querySelectorAll('.gmail_signature, .gmail_signature_prefix, .gmail_quote, .gmail_extra, [contenteditable="false"], [aria-hidden="true"], [role="button"], [class*="placeholder" i]').forEach(dropNode);
    const typed = own.textContent.replace(/[\u200b\ufeff]/g, '').trim();
    return (!typed || /^--\s/.test(typed)) && box.closest('[role="dialog"]')?.querySelector('input[name="subjectbox"]')?.value !== '';
  }
  // Gmail builds the reply box a moment later, so keep looking for about 6 seconds. No reply: nothing is typed.
  function fillFailReply(old, tries, other) {
    const fresh = [...document.querySelectorAll(COMPOSE_BOX)].filter((b) => !old.has(b));
    const box = tries > 2 && fresh.find(isBlankReply);
    // Nothing opened after 1.5 seconds: press the other button.
    if (tries === 11 && !fresh.length && other?.isConnected) pressReply(other);
    if (!box && tries < 42) return (failTimer = setTimeout(fillFailReply, 140, old, tries + 1, other));
    stopFail();
    if (!box) return;
    box.focus();
    const range = document.createRange();
    range.selectNodeContents(box);
    range.collapse(true);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    quiet(() => document.execCommand('insertText', false, HWY_FAIL_REPLY + '\n\n'));
    if (box.textContent.includes('our Highway.com requirements')) return;
    const n = el('div');
    HWY_FAIL_REPLY.split('\n').forEach((line, i) => n.append(...(i ? [el('br'), line] : [line])));
    const gap = el('div');
    gap.append(el('br'));
    const sig = box.querySelector(':scope > .gmail_signature, :scope > .gmail_signature_prefix, :scope > .gmail_quote');
    if (sig) sig.before(n, gap);
    else box.prepend(n, gap);
  }

  // ==== One carrier card: name, MC, phone, rate, then the pills ====
  function riskClass(st, from) {
    const hwy = (srcOn('hwy') && st.hwy) || {};
    const fg = (srcOn('c411') && st.fg) || {};
    if (!srcOn('hwy')) return fg.hasFg ? 'ss-risk' : fg.ok ? 'ss-ok' : 'ss-warn';
    const badDomain = () => (extrasOn('hwy', ['domain']) ? domainBadgeFor(from, hwy) : domainBadge(from, hwy.emails)).cls === 'hwy-mc-fail';
    if (hwy.dnu || isDnuStatus(hwy.connStatus) || isHwyFailLabel(hwy.assessment) || hwy.alerts > 0 || fg.hasFg || (fg.loss && extrasOn('c411', ['loss'])) || badDomain()) return 'ss-risk';
    const clean = lower(hwy.assessment) === 'pass' && connKind(hwy.connStatus) === 'connected' && (!srcOn('c411') || fg.ok);
    return clean ? 'ss-ok' : 'ss-warn';
  }
  // The summary bar checks the newest outside sender in the thread.
  function latestOutsideSender(root) {
    const msgs = [...root.querySelectorAll('.h7, div.kv')];
    return (msgs.length ? msgs : [...root.querySelectorAll('.adn')]).reverse().map((m) => normEmail(messageFromAddr(m))).find((a) => !isSkipCarrierAddr(a)) || '';
  }
  function sumSenderTip(title, addr) {
    const head = 'Checked the latest outside sender in this thread:';
    if (isObj(title)) return { plain: head + '\n' + title.plain, lines: [{ text: head }].concat(title.lines) };
    return head + ' ' + addr + '\n' + title;
  }
  const hwyPhone = (st) => (srcOn('hwy') && st.hwy?.phone) || '';
  // Does the Highway phone match Carrier411?
  function phoneMatchMark(st) {
    const fg = st.fg;
    const hwy10 = nanp10(hwyPhone(st));
    if (!hwy10 || !fgGood(fg) || !fg.c411Phone || session.c411 === false || !srcOn('c411')) return '';
    const ok = hwy10 === (fg.c411Phone10 || nanp10(fg.c411Phone));
    const mark = el('span', 'ss-phone-match ' + (ok ? 'ss-phone-ok' : 'ss-phone-bad'), ok ? '\u2713' : '\u2715', { 'data-ss-phone-match': ok ? '1' : '0' });
    return bindHoverTip(mark, ok ? 'Phone matches Carrier411: ' + fg.c411Phone : 'Phone mismatch \u2014 Highway: ' + st.hwy.phone + ' \u00b7 Carrier411: ' + fg.c411Phone);
  }
  function openC411(mc) {
    const st = mcStore[mc];
    const failed = !!st?.fg?.error || !!st?.fg?.challenge;
    markC411Clicked(mc);
    if (st && !fgGood(st.fg)) {
      Object.assign(st, { _gotFg: false, fg: null });
      notifyMc(mc);
      ensureMc(mc);
    }
    if (!failed) window.open(C411_URL + docketFromMc(mc), '_blank', 'noopener,noreferrer');
  }
  function buildMsgCard(msg, mc, rate, first, sumFrom) {
    const st = ensureMc(mc);
    const from = sumFrom || threadCarrierAddr(msg.querySelector('.hwy-mc-wrap[data-hwy-mc="' + mc + '"]') || msg);
    const name = carrierDisplayName(mc, st) || 'MC ' + mc;
    const card = el('div', 'ss-intel-card ' + riskClass(st, from), null, { 'data-ss-mc': mc });
    const head = el('span', 'ss-intel-row');
    const sep = () => el('span', 'ss-intel-sep', '\u00b7');
    if (first) head.append(minimizeBtn());
    head.append(
      bindHoverTip(el('span', 'ss-intel-name', name, { 'data-ss-full-name': name }), name),
      copyBtn('Copy Carrier + MC/DOT', () => {
        const cur = ensureMc(mc);
        return carrierClipboardText(carrierDisplayName(mc, cur), mc, cur.hwy?.dot, cur.hwy?.mcList);
      }),
      sep(),
      el('span', 'ss-intel-mc', 'MC ' + mc),
      copyBtn('Copy MC', () => copyMcText(mc))
    );
    if (hwyPhone(st)) {
      const phone = el('a', 'ss-intel-phone', st.hwy.phone, { href: 'tel:+1' + nanp10(st.hwy.phone) });
      ['click', 'mousedown'].forEach((t) => phone.addEventListener(t, (ev) => ev.stopPropagation()));
      head.append(sep(), phone, phoneMatchMark(st));
    }
    if (rate != null) {
      const amount = el('span', 'ss-intel-rate', formatUsdAmount(rate), { 'data-ss-rate': rate });
      head.append(sep(), bindRateHi(amount, msg, rate), copyBtn('Copy MC and Rate', () => copyMcRateText(mc, rate)));
    }
    if (srcOn('hwy') && (st.hwy?.dnu || isDnuStatus(st.hwy?.connStatus)) && st.hwy.dnuNote) head.append(el('span', 'ss-intel-note', dnuTip(st.hwy)));

    const pills = el('span', 'ss-intel-pills');
    if (srcOn('hwy')) {
      const hit = onTap(el('span', 'hwy-mc-hit'), () => openHighway(mc));
      paintHwyPills(hit, st, from, msg, mc, !!sumFrom);
      pills.append(hit);
    }
    if (srcOn('c411')) {
      const hit = onTap(el('span', 'hwy-c411-hit'), () => openC411(mc));
      paintC411Pills(hit, st, mc);
      pills.append(hit);
    }
    card.append(head, pills);
    if (shareIconOn()) card.append(shareSnapshotBtn(mc, msg, from));
    return card;
  }
  // What a card shows. The same signature means there is nothing to repaint.
  function cardStateSig(mc, msg, rate) {
    const { hwy, fg } = mcStore[mc] || {};
    const equip = extrasOn('hwy', ['truckPlate', 'trailerPlate', 'truckVin']) && findEquipMentions(unquotedMessageText(messageBodyBox(msg)));
    return JSON.stringify([mc, settingsSig(), shareIconOn(), hwy && { ...hwy, ts: 0, vehicles: hwy.vehicles?.length }, fg && { ...fg, ts: 0 }, session.c411, equip, messageFromAddr(msg), rate]);
  }
  function hydrateFgFromCache(mc) {
    const st = mcStore[mc];
    if (st && !fgGood(st.fg)) st.fg = getC411Cached(mc) || st.fg;
  }
  // Fill a bar with cards, only when something changed.
  function fillBar(bar, items, sumFrom, extra) {
    items.forEach((it) => hydrateFgFromCache(it.mc));
    const sig = [sumFrom, extra].concat(items.map((it) => cardStateSig(it.mc, it.msg, it.rate))).join('\n');
    if (bar._ssSig === sig && bar.firstChild) return false;
    if (fastTipAnchor && bar.contains(fastTipAnchor)) hideFastTip();
    if (eqHiState && items.some((it) => it.msg === eqHiState.msg)) hideEquipHi();
    bar.replaceChildren(...items.map((it, i) => buildMsgCard(it.msg, it.mc, it.rate, i === 0, sumFrom)));
    bar._ssSig = sig;
    return true;
  }

  // ==== Bar size and display mode ====
  const BAR_ZOOM = { 1: 0.75, 2: 0.87, 3: 1 };
  const barSizeKey = () => (summaryMode() ? 'barSize' : 'barSizeEmail');
  const barSizeValue = () => loadSettings()[barSizeKey()];
  function setBarSize(n) {
    loadSettings()[barSizeKey()] = n;
    saveSettings(loadSettings());
    refreshPanel();
  }
  function syncModeClass() {
    const de = document.documentElement;
    const zoom = String(BAR_ZOOM[barSizeValue()]);
    if (de.style.getPropertyValue('--ss-bar-zoom') !== zoom) de.style.setProperty('--ss-bar-zoom', zoom);
    de.classList.toggle('ss-mode-sum', summaryMode() && !isPaused());
  }
  function applyUiMode() {
    syncModeClass();
    if (isPaused()) return;
    if (!summaryMode()) dropSumBar();
    schedulePaintBar();
    paintMcLookupBar();
  }
  function setDisplayMode(v) {
    loadSettings().display = v;
    saveSettings(loadSettings());
    refreshPanel();
  }

  // ==== A bar on top of one email (per-email mode, or a thread with two or more carriers) ====
  function messageHeaderHost(msg) {
    const row = msg.querySelector('tr.acZ');
    const table = row?.closest('table') || msg.querySelector('.gE table.cf.gJ, table.cf.gJ');
    if (!table) return msg.querySelector('.gE') || msg;
    const top = row || table.querySelector('tbody > tr, tr');
    let tr = table.querySelector('tr.ss-intel-tr');
    if (!tr) {
      tr = el('tr', 'ss-intel-tr');
      tr.append(el('td'));
      if (top) top.after(tr);
      else table.append(tr);
    }
    const td = tr.firstChild;
    td.colSpan = [...(top?.children || [])].reduce((n, c) => n + (c.colSpan || 1), 0) || 4;
    // Line the bar up with the message's menu button on the right.
    const winW = window.innerWidth;
    if (!td.style.getPropertyValue('--ss-time-pad') || Math.abs(winW - (Number(td.getAttribute('data-ss-w')) || 0)) > 24) {
      const menu = top?.querySelector('[aria-label*="More message" i], td.gH.acX') || table;
      const pad = Math.round(table.getBoundingClientRect().right - menu.getBoundingClientRect().right);
      td.style.setProperty('--ss-time-pad', (pad >= 0 && pad <= 80 ? pad : 0) + 'px');
      td.setAttribute('data-ss-w', winW);
    }
    return td;
  }
  function paintEmailBar(msg, mcs, rate) {
    const host = messageHeaderHost(msg);
    const bar = msg.querySelector('.ss-intel-msg') || el('div', 'ss-intel-msg ss-v1-host');
    if (bar.parentNode !== host) host.append(bar);
    fillBar(bar, mcs.map((mc) => ({ mc, msg, rate })), '');
    bar._ssNav = navOf(openThreadRoot());
    return bar;
  }
  function reflowIntelToPane() {
    const root = openThreadRoot();
    const w = root ? root.getBoundingClientRect().width : 0;
    if (w <= 80) return;
    root.querySelectorAll('.ss-intel-msg, tr.ss-intel-tr td, .ss-intel-host').forEach((n) => {
      n.style.maxWidth = Math.max(120, Math.round(w - 8)) + 'px';
      n.removeAttribute('data-ss-w');
    });
    placeSumSoon(true);
  }

  // ==== Painting: one summary bar for the thread, or a bar per email ====
  let barQueue = [];
  function drainBarQueue() {
    if (isPaused() || document.hidden) return (barQueue = []);
    if (!scrollBusy()) barQueue.splice(0, 4).forEach((job) => job.msg.isConnected && paintEmailBar(job.msg, job.mcs, job.rate));
    if (barQueue.length) later('bars', 32, drainBarQueue);
    else reflowIntelToPane();
  }
  function paintBar() {
    dropYesterday();
    bumpCutEpoch();
    syncModeClass();
    if (isPaused()) return;
    const sumMode = summaryMode();
    const root = openThreadRoot();
    if (!root || (sumMode && navBlocks(root))) {
      dropAllBars();
      return paintMcLookupBar();
    }
    const msgs = uniq(threadScanMessages(root).concat(wrapsIn(root).map(messageRoot).filter(Boolean)));
    learnMcsFromThread(root);
    root.querySelectorAll('.iA.g6 .hwy-mc-wrap').forEach((w) => snippetIsCutOff(w.closest('.iA.g6'), w.getAttribute('data-hwy-mc')) && unwrapToText(w));
    const rateMap = senderRateMap(root);
    const subject = ownMcs(threadSubjectIn(root));
    const rows = msgs.map((msg, i) => {
      const mcs = barMcsForMessage(msg);
      return { msg, mcs: uniqMcs(mcs.length || i < msgs.length - 1 ? mcs : subject) };
    });
    let items = [];
    if (sumMode) {
      rows.forEach((r) => (r.mcs = r.mcs.filter((mc) => !threadCutSnippetMc(mc))));
      items = carriersInOrder(rows, rateMap);
      if (!items.length) items = mcsFromRootText(root).map((mc) => ({ mc, msg: msgs[msgs.length - 1] || root, rate: null }));
    }
    // Two or more carriers in one thread: a bar on each email instead of one summary bar.
    const perEmail = !sumMode || (items.length > 1 && !isFullMessageView() && rows.some((r) => r.mcs.length));
    const keep = new Set();
    if (perEmail) {
      dropSumBar();
      barQueue = [];
      rows.filter((r) => r.mcs.length).forEach((r) => {
        const old = r.msg.querySelector('.ss-intel-msg');
        const rate = rateForBarMessage(r.msg, rateMap);
        // Emails that are off screen keep their bar, or get one after the visible ones.
        if (!sumMode || msgInViewport(r.msg)) keep.add(paintEmailBar(r.msg, r.mcs, rate));
        else if (old) keep.add(old);
        else barQueue.push({ ...r, rate });
      });
      if (barQueue.length) later('bars', 32, drainBarQueue);
    } else paintSummaryBar(root, items, latestOutsideSender(root));
    allBars().forEach((b) => keep.has(b) || b.remove());
    dropEmptyHosts();
    wrapRatesInOpenThread(root);
    reflowIntelToPane();
  }
  function dropEmptyHosts() {
    document.querySelectorAll('tr.ss-intel-tr, .ss-intel-host').forEach((h) => h.querySelector('.ss-intel-msg') || h.remove());
  }
  // Every carrier once. The card uses the newest email that mentions it; the order follows the oldest.
  function carriersInOrder(rows, rateMap) {
    const seen = new Map();
    const isBefore = (a, b) => !!(a.compareDocumentPosition(b) & 4);
    rows.forEach(({ msg, mcs }) =>
      mcs.forEach((mc, at) => {
        const it = seen.get(mc);
        if (!it) seen.set(mc, { mc, msg, rate: rateForBarMessage(msg, rateMap), first: msg, at });
        else if (isBefore(msg, it.first)) Object.assign(it, { first: msg, at });
      })
    );
    return [...seen.values()].sort((a, b) => (a.first === b.first ? a.at - b.at : isBefore(a.first, b.first) ? -1 : 1));
  }
  // Last resort: read all visible text in the thread, newest first.
  function mcsFromRootText(root) {
    const bodies = isFullMessageView() ? [document.body] : [...root.querySelectorAll('div.a3s, div.ii.gt, .iA.g6, blockquote, .gmail_quote')].reverse();
    const frames = [...document.querySelectorAll('iframe')].map((f) => quiet(() => f.contentDocument?.body));
    const text = (n) => (n && !skipScanNode(n) ? String(n.innerText || '').slice(0, 8000) : '');
    let left = 60000;
    const own = bodies.map((b) => (left > 0 ? text(b) : '')).filter((t) => (left -= t.length, t));
    return mcsInText((own.length ? own : [text(root)]).concat(frames.map(text)).join('\n'));
  }

  // ==== The summary bar ====
  const sumOpen = {};
  const sumThreadKey = (root) => root.getAttribute('data-thread-perm-id') || location.hash;
  const navOf = (root) => ({ key: root ? sumThreadKey(root) : '', hash: location.hash });
  function paintSummaryBar(root, items, sumFrom) {
    let bar = document.getElementById('ss-intel-bar');
    if (!items.length) return dropNode(bar);
    bar = bar || el('div', 'ss-intel-msg ss-sum-bar', null, { id: 'ss-intel-bar' });
    if (bar.parentNode !== document.body) document.body.append(bar);
    const key = sumThreadKey(root);
    const open = !!sumOpen[key];
    const extra = items.length - 1;
    const list = bar.querySelector('.ss-sum-list') || el('div', 'ss-sum-list');
    const changed = fillBar(list, open ? items : items.slice(0, 1), sumFrom, open + '|' + extra);
    if (changed || !list.parentNode) {
      bar.replaceChildren(list);
      if (extra) {
        const more = el('button', 'ss-sum-more', open ? 'Show less \u25b4' : '+' + extra + ' more \u25be', { type: 'button' });
        list.before(
          onTap(more, () => {
            sumOpen[key] = !open;
            schedulePaintBar();
          })
        );
      }
      bar._ssNav = navOf(root);
    }
    placeSumBar(bar, root, changed);
  }
  // ---- Where the bar goes: right side of the reading pane, in the strip between Gmail's toolbar and the subject.
  // The browser tells us about size changes; there is no polling.
  const sumGeo = { root: null, pane: null, box: null, dy: null, right: 0, tries: 0 };
  const sumSizes = new ResizeObserver(() => placeSumSoon(true));
  // The pane is the box that may scroll, also while its email is too short to need it.
  function findScrollPane(from) {
    for (let n = from; n && n !== document.body; n = n.parentElement) {
      if (/(auto|scroll|overlay)/.test(getComputedStyle(n).overflowY) && n.clientHeight > 0) return n;
    }
    return null;
  }
  // Left and right edge of the reading column.
  function columnBounds(subj, root, pane) {
    const win = document.documentElement.clientWidth;
    const s = subj.getBoundingClientRect();
    const r = root.getBoundingClientRect();
    let col = null;
    if (pane) {
      const p = pane.getBoundingClientRect();
      if (pane.clientWidth > 120) col = { left: p.left, right: Math.min(p.left + pane.clientWidth, win) };
    }
    if (!col) {
      // The widest box around the subject that is not the whole window (that would include the left menu).
      const boxes = [];
      for (let n = subj; n && n !== document.body; n = n.parentElement) {
        const b = n.getBoundingClientRect();
        if (b.width > 240 && b.left <= s.left + 2 && b.right >= s.right - 2 && b.right <= win + 1) boxes.push(b);
      }
      boxes.sort((a, b) => (b.left >= 60) - (a.left >= 60) || b.width - a.width);
      col = { left: (boxes[0] || s).left, right: Math.min((boxes[0] || s).right, win) };
    }
    if (r.width > 300 && r.right < col.right && r.right > col.left + 300) col.right = r.right;
    return col;
  }
  // Bottom of the "1 of 50" or "1\u201350 of many" text in Gmail's toolbar, or null while it is not there.
  function pagerBottom(limit) {
    const rects = [];
    document.querySelectorAll('.Dj').forEach((d) => {
      if (!/\d\s+of\s+\S/.test(d.textContent)) return;
      const range = document.createRange();
      range.selectNodeContents(d);
      rects.push(...range.getClientRects());
    });
    const pager = rects.filter((r) => r.height > 0 && r.bottom <= limit).map((r) => r.bottom);
    return pager.length ? Math.max(...pager) - 1 : null;
  }
  // Without that text: the lowest thing right above the pane.
  function toolbarBottom(x0, x1, paneTop) {
    for (let y = Math.min(paneTop - 1, window.innerHeight - 2); y >= Math.max(paneTop - 70, 1); y -= 8) {
      for (let x = x0; x <= x1; x += 36) {
        const n = document.elementFromPoint(x, y);
        const hit = n?.closest('a, button, input, select, textarea, img, svg, [role="button"], [role="link"], [role="tab"], [role="checkbox"], [data-tooltip]') || (n && [...n.childNodes].some((k) => k.nodeType === 3 && k.nodeValue.trim()) && n);
        if (hit && hit.getBoundingClientRect().height <= 90) return Math.min(y + 8, paneTop - 1);
      }
    }
    return Math.max(paneTop - 70, 1);
  }
  // One line when it fits, else Highway and Carrier411 on their own lines next to the name, or under it.
  const SUM_STYLES = ['ss-tight', 'ss-sum-wrap', 'ss-sum-stack', 'ss-thin'];
  function fitSumBar(bar, avail) {
    const more = bar.querySelector('.ss-sum-more');
    const cards = [...bar.querySelectorAll('.ss-intel-card')];
    bar.style.setProperty('--ss-bw', 'none');
    bar.classList.remove(...SUM_STYLES);
    const room = Math.max(160, avail - (more ? more.offsetWidth + 6 : 0));
    const fits = () => cards.every((c) => c.scrollWidth <= room);
    if (!fits()) bar.classList.add('ss-tight');
    if (!fits()) {
      bar.classList.add('ss-sum-wrap');
      bar.classList.toggle('ss-sum-stack', cards.some((c) => c.firstChild.offsetWidth + 260 > room));
    }
    bar.style.setProperty('--ss-bw', room + 'px');
  }
  function placeSumBar(bar, root, full) {
    if (threadGone(root)) return dropAllBars();
    const g = sumGeo;
    const subj = threadSubjectIn(root) || root;
    if (g.root !== root || (g.pane && !g.pane.isConnected)) {
      if (g.box) g.box.style.borderTop = '';
      Object.assign(g, { root, pane: findScrollPane(subj), dy: null, tries: 0 });
      // What scrolls inside the reading pane: a bar of several lines moves it down.
      for (g.box = subj; g.box !== root && g.box.parentElement !== g.pane; ) g.box = g.box.parentElement;
      sumSizes.disconnect();
      sumSizes.observe(root);
      if (g.pane) sumSizes.observe(g.pane);
    }
    // Without an inner scroll pane the page itself scrolls.
    const scrolled = g.pane ? g.pane.scrollTop : window.scrollY;
    const paneTop = g.pane ? g.pane.getBoundingClientRect().top : root.getBoundingClientRect().top + window.scrollY;
    const col = columnBounds(subj, root, g.pane);
    const width = col.right - col.left;
    if (full || g.dy == null) {
      const pushed = parseFloat(g.box.style.borderTopWidth) || 0;
      const contentTop = subj.getBoundingClientRect().top + scrolled - pushed;
      bar.style.visibility = 'hidden';
      fitSumBar(bar, Math.max(120, Math.round(width - 16)));
      const x1 = Math.round(col.right - 8);
      const x0 = Math.round(Math.max(col.left + 8, x1 - bar.offsetWidth));
      const pager = pagerBottom(Math.max(contentTop, paneTop));
      const free = pager == null ? toolbarBottom(x0, x1, Math.round(paneTop)) : pager;
      // Gmail can load its toolbar after the thread: look again for a few seconds.
      if (pager == null && g.tries++ < 15) later('pager', 400, () => placeSumSoon(true));
      const h = bar.querySelector('.ss-intel-card').getBoundingClientRect().height || 22;
      const room = Math.max(0, Math.min(14, Math.round(contentTop - paneTop - 3)));
      const wrapped = bar.classList.contains('ss-sum-wrap');
      bar.classList.toggle('ss-thin', !wrapped && free + 2 + h > paneTop + room - 1);
      // A bar of several lines moves the email down, so it does not cover the subject.
      const push = wrapped ? Math.max(0, Math.round(free + 2 + h + 6 - contentTop)) : 0;
      if (push !== pushed) g.box.style.borderTop = push ? push + 'px solid transparent' : '';
      g.dy = free + 2 - paneTop;
      g.right = Math.max(0, Math.round(document.documentElement.clientWidth - col.right + 8));
    }
    const top = Math.round(paneTop + g.dy);
    if (width <= 120 || top <= 0) return dropAllBars();
    bar.style.top = top + 'px';
    bar.style.right = g.right + 'px';
    bar.style.visibility = 'visible';
  }
  let placeFull = false;
  function placeSumSoon(full) {
    placeFull = placeFull || full === true;
    later('place', 16, () => {
      const bar = document.getElementById('ss-intel-bar');
      if (bar && !document.hidden) placeSumBar(bar, sumGeo.root, placeFull);
      placeFull = false;
    });
  }

  // ---- The bar sits on top of Gmail, so it is removed the moment you leave a thread. It stays away for that
  // thread for 1.5 s, because Gmail keeps the old thread on the page for a while.
  let navHold = null;
  let navClearedRoot = null;
  function clearSumBarForNav(fromClick) {
    const bar = document.getElementById('ss-intel-bar') || allBars()[0];
    const nav = bar?._ssNav;
    if (isPaused() || !nav || (fromClick !== true && location.hash === nav.hash)) return;
    // Gmail sometimes changes the address only after it showed the new thread: that bar is right.
    const root = openThreadRoot();
    if (fromClick !== true && navClearedRoot && root && root !== navClearedRoot && location.hash.includes('/') && nav.key === sumThreadKey(root)) {
      nav.hash = location.hash;
      navClearedRoot = null;
      return;
    }
    navHold = { key: nav.key, until: Date.now() + 1500 };
    navClearedRoot = root;
    dropAllBars();
  }
  function navBlocks(root) {
    if (!navHold || sumThreadKey(root) !== navHold.key || Date.now() > navHold.until) navHold = null;
    else setTimeout(schedulePaintBar, navHold.until - Date.now() + 50);
    return !!navHold;
  }
  function onRowClick(ev) {
    const row = ev.target.closest?.('tr.zA');
    if (!row || ev.target.closest('[role="checkbox"], .oZ, .T-KT')) return;
    const bar = document.getElementById('ss-intel-bar') || allBars()[0];
    const key = (row.matches('[data-thread-perm-id]') ? row : row.querySelector('[data-thread-perm-id]'))?.getAttribute('data-thread-perm-id');
    if (bar && !(key && key === bar._ssNav?.key)) clearSumBarForNav(true);
  }
  function bindNavigation() {
    ['hashchange', 'popstate'].forEach((t) => window.addEventListener(t, clearSumBarForNav, true));
    // Gmail also changes the address without either event.
    ['pushState', 'replaceState'].forEach((fn) => {
      const orig = history[fn];
      history[fn] = function (...args) {
        const before = location.href;
        const r = orig.apply(this, args);
        if (location.href !== before) clearSumBarForNav();
        return r;
      };
    });
    document.addEventListener('click', onRowClick, true);
  }

  // ==== MC lookup in the settings panel ====
  let lookupMcNum = '';
  const lookupPart = (sel) => document.getElementById('ss-hwy-c411-panel')?.querySelector(sel) || null;
  function setLookupError(text) {
    const err = lookupPart('.ss-lu-err');
    if (err) err.textContent = text;
  }
  function closeMcLookup() {
    lookupMcNum = '';
    dropNode(lookupPart('.ss-lu-result'));
    setLookupError('');
  }
  function submitMcLookup(raw) {
    const mc = normMc(raw);
    setLookupError(mc.length < 4 ? 'Enter an MC number.' : '');
    if (mc.length < 4) return;
    lookupMcNum = mc;
    ensureMc(mc);
    paintMcLookupBar();
  }
  function paintMcLookupBar() {
    const row = lookupMcNum && lookupPart('.ss-lu-row');
    if (!row) return;
    let host = lookupPart('.ss-lu-result');
    if (!host) {
      host = el('div', 'ss-lu-result');
      host.append(el('div', 'ss-intel-msg ss-v1-host'), onTap(el('button', 'ss-lu-clear', 'Clear', { type: 'button' }), closeMcLookup));
      row.after(host);
    }
    const root = openThreadRoot();
    const msg = root && messageRoot(wrapsIn(root).filter((w) => w.getAttribute('data-hwy-mc') === lookupMcNum).pop());
    const rate = msg ? rateForBarMessage(msg, senderRateMap(root)) : null;
    fillBar(host.firstChild, [{ mc: lookupMcNum, msg: msg || document.body, rate }], '');
    fitLookupResult(host.querySelector('.ss-intel-card'));
    const { hwy, fg } = mcStore[lookupMcNum] || {};
    setLookupError(hwy?.login || (fg?.login && !hwy) ? 'Sign in to finish this lookup.' : '');
  }
  // Keep the phone and its check together, and hide dividers that end up at the start of a line.
  function fitLookupResult(card) {
    const [name, phone] = ['.ss-intel-name', '.ss-intel-phone'].map((s) => card.querySelector(s));
    const isLower = (a, b) => a.getBoundingClientRect().top > b.getBoundingClientRect().top + 4;
    name.style.maxWidth = '100%';
    if (phone && !card.querySelector('.ss-lu-phone')) {
      const box = el('span', 'ss-lu-phone');
      const parts = [phone.previousSibling, phone, card.querySelector('.ss-phone-match')].filter(Boolean);
      parts[0].before(box);
      box.append(...parts);
    }
    const box = card.querySelector('.ss-lu-phone');
    if (box) box.firstChild.style.display = isLower(box, name) ? 'none' : '';
  }

  // ==== "Copy image": the carrier card as a PNG ====
  const SNAP_FONT = 'px Roboto, Arial, sans-serif';
  const SOLID = [24, 13, '800', 11];
  const SOFT = [20, 12, '700', 8];
  // First match wins: class pattern, background, text, border, [height, font size, weight, padding]
  const SNAP_PILLS = [
    [/ss-fgbad/, '#b3433a', '#fff', '#b3433a', SOLID],
    [/hwy-mc-pass.*ss-verdict/, '#2e7d4f', '#fff', '#2e7d4f', SOLID, true],
    [/hwy-mc-fail.*ss-verdict/, '#b3433a', '#fff', '#b3433a', SOLID, true],
    [/hwy-mc-partial.*ss-verdict/, '#c98a1a', '#fff', '#c98a1a', SOLID, true],
    [/ss-fgok/, '#e3f1e8', '#2e7d4f', '#c3e0cc', [18, 11, '500', 7]],
    [/hwy-mc-dnu/, '#f6e3e0', '#9c3a33', '#ecd0cb', [20, 12, '800', 8]],
    [/hwy-mc-(fail|units-low|noconn)/, '#f6e3e0', '#9c3a33', '#ecd0cb', SOFT],
    [/hwy-mc-(basic-mid|unmatch)/, '#fbf0da', '#9a6712', '#f0dcaf', SOFT],
    [/hwy-mc-wait/, '#f1f3f4', '#5f6368', '#e3e6e8', SOFT],
    [/./, '#e3f1e8', '#2e7d4f', '#c3e0cc', SOFT]
  ];
  // The same pills as on the card, read as { text, cls, mark }.
  function snapshotChips(paint) {
    const hit = el('span');
    paint(hit);
    return [...hit.querySelectorAll('.hwy-mc-pill')].map((p) => {
      const text = squash(p.textContent).replace(/\s*\u25be$/, '');
      if (/^(Retry|Sign in to Carrier411)$/.test(text)) return { text: 'C411 N/A', cls: 'hwy-mc-wait', mark: '' };
      return { text, cls: p.className, mark: p.querySelector('.hwy-check') ? '\u2713' : p.querySelector('.hwy-x') ? '\u2715' : '' };
    });
  }
  function snapshotData(mc, msg, from) {
    const st = ensureMc(mc);
    const groups = [];
    if (srcOn('hwy')) groups.push({ logo: HWY_LOGO, chips: snapshotChips((hit) => paintHwyPills(hit, st, from, msg, mc)) });
    if (srcOn('c411')) groups.push({ logo: C411_LOGO, chips: snapshotChips((hit) => paintC411Pills(hit, st, mc)) });
    const dot = digits(st.hwy?.dot) || digits(st.fg?.dot);
    return { name: carrierDisplayName(mc, st) || 'MC ' + mc, mcLine: padMcLine(mc), dot: dot && 'DOT ' + dot, phone: hwyPhone(st), match: phoneMatchMark(st).textContent || '', groups };
  }
  const loadImage = (src) =>
    new Promise((done) => {
      const img = new Image();
      img.onload = () => done(img);
      img.onerror = () => done(null);
      img.src = src;
    });
  // Draws the card's content and returns its size. It runs twice: once to measure, once for real.
  function drawSnapshot(ctx, d) {
    const X0 = 24;
    let right = 0;
    const width = (text, font) => {
      ctx.font = font + SNAP_FONT;
      return Math.ceil(ctx.measureText(text).width);
    };
    const write = (text, font, color, x, y) => {
      const w = width(text, font);
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      right = Math.max(right, x + w);
      return x + w;
    };
    const box = (x, y, w, h, r, fill, stroke) => {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = stroke || fill;
      if (stroke) ctx.stroke();
      right = Math.max(right, x + w);
    };
    const phoneMark = (x, y) => d.match && write(d.match, '800 13', d.match === '\u2713' ? '#1a6d38' : '#b91c1c', x, y);
    write(d.name, '800 16', '#111111', X0, 40);
    const nameW = width(d.name, '800 16');
    const mcW = width(d.mcLine, '800 12') + 14;
    box(X0, 46, mcW, 18, 9, '#e8f0fe');
    write(d.mcLine, '800 12', '#0b57d0', X0 + 7, 60);
    let x = X0 + mcW;
    if (d.dot) {
      write('\u00b7', '500 13', '#80868b', x + 4, 60);
      x = write(d.dot, '600 13', '#3c4043', x + 12, 60);
    }
    const beside = !!d.phone && x - X0 + 12 + width(d.phone, '500 13') + (d.match ? 14 : 0) <= Math.max(nameW, 280);
    if (beside) {
      write('\u00b7', '500 13', '#80868b', x + 4, 60);
      phoneMark(write(d.phone, '500 13', '#202124', x + 14, 60) + 2, 60);
    } else if (d.phone) phoneMark(write(d.phone, '500 12', '#5f6368', X0, 78) + 4, 78);
    const y = d.phone && !beside ? 90 : 72;
    x = X0;
    d.groups.forEach((g, i) => {
      if (i) {
        box(x + 4, y + 2, 1, 20, 0, '#dadce0');
        x += 11;
      }
      if (g.img) ctx.drawImage(g.img, x, y + 4, 16, 16);
      else box(x, y + 4, 16, 16, 3, '#e8f0fe');
      x += 22;
      g.chips.forEach((c) => {
        const [, bg, fg, bd, [h, size, weight, pad], upper] = SNAP_PILLS.find((p) => p[0].test(c.cls));
        const label = upper ? c.text.toUpperCase() : c.text;
        const w = width(label, weight + ' ' + size) + pad * 2 + (c.mark ? 16 : 0);
        box(x, y + (24 - h) / 2, w, h, h / 2, bg, bd);
        if (c.mark) write(c.mark, '700 11', fg, x + pad, y + 16);
        write(label, weight + ' ' + size, fg, x + pad + (c.mark ? 14 : 0), y + 12 + size / 2 - 1);
        x += w + 6;
      });
    });
    return { w: right + X0, h: y + 48 };
  }
  async function renderSnapshot(mc, msg, from) {
    const d = snapshotData(mc, msg, from);
    for (const g of d.groups) g.img = await loadImage(g.logo);
    const canvas = el('canvas');
    const ctx = canvas.getContext('2d');
    const { w, h } = drawSnapshot(ctx, d);
    canvas.width = w * 2;
    canvas.height = h * 2;
    ctx.scale(2, 2);
    ctx.imageSmoothingQuality = 'high';
    Object.assign(ctx, { shadowColor: 'rgba(60,64,67,0.18)', shadowBlur: 10, shadowOffsetY: 3, fillStyle: '#ffffff', strokeStyle: '#dadce0' });
    ctx.beginPath();
    ctx.roundRect(10.5, 10.5, w - 21, h - 21, 14);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();
    drawSnapshot(ctx, d);
    return new Promise((done) => canvas.toBlob(done, 'image/png'));
  }
  function showShareToast(anchor, text) {
    document.querySelectorAll('.ss-share-toast').forEach(dropNode);
    const tip = el('div', 'ss-share-toast', text);
    inPage(tip);
    const r = anchor.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.round(r.left)) + 'px';
    tip.style.top = Math.max(8, Math.round(r.bottom + 6)) + 'px';
    setTimeout(() => tip.remove(), 1600);
  }
  function shareSnapshotBtn(mc, msg, from) {
    const b = bindHoverTip(el('button', 'ss-share-btn', null, { type: 'button', 'aria-label': 'Copy image' }), 'Copy image. Alt-click or Shift-click to save.');
    b.append(svg(24, { ...LINE_ICON, 'aria-hidden': 'true' }, ['M12 3v12', 'M8 7l4-4 4 4', 'M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6'].map((d) => ['path', { d }])));
    return onTap(b, async (ev) => {
      const png = await renderSnapshot(mc, msg, from);
      const copied = !ev.altKey && !ev.shiftKey && (await quiet(() => navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]).then(() => true, () => false)));
      if (!copied) {
        const a = el('a', '', null, { href: URL.createObjectURL(png), download: 'MC-' + mc + '-snapshot.png' });
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }
      showShareToast(b, copied ? 'Copied image!' : 'Saved image');
    });
  }

  // ==== Settings panel ====
  let panelEl = null;
  let shadeEl = null;
  let lastToggle = 0;
  const textInput = (cls, attrs) => el('input', cls, null, { type: 'text', ...attrs });
  // Gmail has keyboard shortcuts: typing and clicking inside the panel must not reach it.
  const keepInside = (n, ...types) => {
    types.forEach((t) => n.addEventListener(t, (ev) => ev.stopPropagation()));
    return n;
  };
  function saveOrgMcFromPanel() {
    const inp = panelEl.querySelector('.ss-org-mc');
    const typed = parseMcList(inp.value);
    const before = loadIgnoreList().join();
    if (typed.length) {
      saveOrgTyped(typed);
      setOrgMcNeeded(false);
      typed.forEach(dropOrgMcWraps);
      if (before !== typed.join()) rescanAfterIgnoreChange();
    } else if (!inp.value.trim()) setOrgMcNeeded(true);
    syncMcBadge();
  }
  function closePanel() {
    if (!panelEl) return;
    saveOrgMcFromPanel();
    [panelEl, shadeEl].forEach((n) => {
      n.classList.remove('ss-open');
      setTimeout(() => n.remove(), 180);
    });
    panelEl = shadeEl = null;
  }
  function togglePanel() {
    if (Date.now() - lastToggle < 350) return;
    lastToggle = Date.now();
    if (panelEl) closePanel();
    else openPanel();
  }
  function setRunPaused(paused) {
    const s = loadSettings();
    s.paused = paused;
    saveObj(SETTINGS_KEY, s);
    applyPausedState();
    refreshPanel();
  }
  function refreshPanel() {
    if (panelEl) renderPanel(panelEl.querySelector('.ss-set-search').value);
  }
  // Two or three choices side by side.
  function segSwitch(opts, cur, pick) {
    const g = el('span', 'cs-seg');
    g.append(...opts.map(([value, label]) => onTap(el('span', value === cur ? 'cs-opt cs-on' : 'cs-opt', label), () => value === cur || pick(value))));
    return g;
  }
  // On / off for a whole site.
  function srcSwitch(which) {
    const sw = el('span', 'ss-src-sw', null, { 'data-ss-src': which, role: 'switch' });
    const track = el('span', 'ss-src-track');
    track.append(el('span', 'ss-src-knob'));
    sw.append(el('span', 'ss-src-lab'), track);
    return onTap(sw, () => {
      const s = loadSettings();
      s.src[which] = !s.src[which];
      saveSettings(s);
      refreshPanel();
      syncMcBadge();
      paintLoginNotes();
      if (s.src[which]) probeSessions(true);
      kickScan();
    });
  }
  function paintSrcSection(which) {
    const on = srcOn(which);
    const sw = panelEl.querySelector('.ss-src-sw[data-ss-src="' + which + '"]');
    const list = panelEl.querySelector('#ss-set-' + which);
    sw.classList.toggle('ss-src-off', !on);
    sw.setAttribute('aria-checked', String(on));
    sw.title = on ? 'Turn off if you do not use this site' : 'Turn back on';
    sw.firstChild.textContent = on ? 'On' : 'Off';
    list.style.display = on ? '' : 'none';
    dropNode(list.parentElement.querySelector('.ss-src-note'));
    const site = SITES[which].alt;
    if (!on) list.after(el('p', 'ss-set-hint ss-src-note', site + ' is off. No ' + site + ' lookups, chips or sign-in notices.'));
  }
  // The number boxes under some pills: [label, setting, step], with text around them.
  const ROW_EXTRAS = {
    units: [['If less than', 'unitsMin', '1'], 'units, badge is red'],
    cargo: [['If less than', 'cargoMinK', '1'], 'K, badge is red'],
    safety: [['Green \u2264', 'safetyGreen'], ['Yellow \u2264', 'safetyYellow'], ['Red >', 'safetyRed']],
    authAge: [['Red if under', 'authAgeYears'], 'years', ['or renamed within', 'changeYears'], 'years']
  };
  function numberBox(label, key, step) {
    const inp = keepInside(el('input', 'ss-set-num', null, { type: 'number', min: '0', step: step || 'any', value: loadThresh()[key] }), 'mousedown', 'click', 'keydown');
    const store = (v) => {
      loadThresh()[key] = v;
      saveSettings(loadSettings());
    };
    inp.addEventListener('input', () => isNum(inp.value) && store(Number(inp.value)));
    inp.addEventListener('change', () => {
      if (isNum(inp.value)) return;
      inp.value = DEFAULT_THRESH[key];
      store(DEFAULT_THRESH[key]);
    });
    const lab = keepInside(el('label', 'ss-set-nlab', label + ' '), 'click');
    lab.append(inp);
    return lab;
  }
  // One pill setting: drag to reorder, click to turn on or off.
  function settingRow(which, item, meta, query) {
    const row = el('div', 'ss-set-row', null, { draggable: 'true', 'data-id': item.id, title: meta.source });
    const box = el('span', 'ss-set-check', '', { role: 'checkbox' });
    const paintBox = () => {
      box.setAttribute('aria-checked', String(item.on));
      box.textContent = item.on ? '\u2713' : '';
      box.style.background = item.on ? '#1a73e8' : '#fff';
      box.style.borderColor = item.on ? '#1a73e8' : '#5f6368';
    };
    paintBox();
    if (query && !lower(meta.label).includes(query) && !item.id.includes(query)) row.classList.add('ss-hidden-row');
    const grip = el('span', 'ss-set-grip', '\u22ee\u22ee', { title: 'Drag to reorder' });
    row.append(grip, box, el('span', 'ss-set-lab', meta.label));
    const extra = ROW_EXTRAS[item.id];
    if (extra) {
      const more = keepInside(el('div', 'ss-set-extra'), 'click', 'mousedown');
      more.append(...extra.map((a) => (Array.isArray(a) ? numberBox(...a) : a)));
      row.classList.add('ss-has-extra');
      row.append(more);
    }
    onTap(row, (ev) => {
      if (ev.target === grip) return;
      item.on = !item.on;
      paintBox();
      saveSettings(loadSettings());
    });
    const marks = ['ss-set-drop-before', 'ss-set-drop-after'];
    const clearMarks = () => row.parentNode?.querySelectorAll('.' + marks.join(', .')).forEach((n) => n.classList.remove(...marks));
    row.addEventListener('dragstart', (ev) => {
      ev.dataTransfer.setData('text/plain', item.id);
      ev.dataTransfer.effectAllowed = 'move';
      row.classList.add('ss-set-dragging');
    });
    row.addEventListener('dragend', () => {
      row.classList.remove('ss-set-dragging');
      clearMarks();
    });
    row.addEventListener('dragover', (ev) => {
      ev.preventDefault();
      ev.dataTransfer.dropEffect = 'move';
      clearMarks();
      const r = row.getBoundingClientRect();
      row.classList.add(marks[ev.clientY < r.top + r.height / 2 ? 0 : 1]);
    });
    row.addEventListener('dragleave', (ev) => row.contains(ev.relatedTarget) || row.classList.remove(...marks));
    row.addEventListener('drop', (ev) => {
      ev.preventDefault();
      const after = row.classList.contains(marks[1]);
      clearMarks();
      const list = loadSettings()[which];
      const moved = list.find((x) => x.id === ev.dataTransfer.getData('text/plain'));
      if (!moved || moved === item) return;
      list.splice(list.indexOf(moved), 1);
      list.splice(list.indexOf(item) + (after ? 1 : 0), 0, moved);
      saveSettings(loadSettings());
      refreshPanel();
    });
    return row;
  }
  // Pause, display mode, bar size and copy image.
  function quickSection(host) {
    const s = loadSettings();
    const lined = (label, sw) => {
      const r = el('div', 'cs-r cs-r2');
      r.append(el('span', 'cs-lbl', label), sw);
      return r;
    };
    const run = el('button', s.paused ? 'cs-run cs-paused' : 'cs-run', null, {
      type: 'button',
      title: 'Pause turns off scanning and removes carrier info from Gmail until you turn it back on. No page refresh needed.'
    });
    const bars = ['2', '7'].map((x) => ['rect', { x, y: '1.5', width: '3', height: '9', rx: '0.8', fill: 'currentColor' }]);
    const play = [['path', { d: 'M3 1.6v8.8c0 .6.7 1 1.2.7l7-4.4c.5-.3.5-1.1 0-1.4l-7-4.4C3.7.6 3 1 3 1.6z', fill: 'currentColor' }]];
    run.append(svg(12, { width: '11', height: '11', 'aria-hidden': 'true' }, s.paused ? play : bars), el('span', '', s.paused ? 'Resume' : 'Pause'));
    const top = el('div', 'cs-r');
    top.append(onTap(run, () => setRunPaused(!isPaused())), segSwitch([['summary', 'Summary bar'], ['email', 'Per email']], s.display, setDisplayMode));
    const share = lined(
      'Copy image',
      segSwitch([[false, 'Off'], [true, 'On']], s.shareIcon, (v) => {
        s.shareIcon = v;
        saveSettings(s);
        refreshPanel();
      })
    );
    host.classList.toggle('ss-set-sec-off', s.paused);
    host.replaceChildren(
      top,
      el('div', 'cs-note', 'Per email: splits results by email when a thread has MCs from different senders.'),
      lined('Bar size', segSwitch([[1, 'S'], [2, 'M'], [3, 'L']], barSizeValue(), setBarSize)),
      share
    );
  }
  // Look up an MC that is not in an email.
  function lookupSection() {
    const mc = textInput('', { placeholder: 'Input MC number', 'aria-label': 'Input MC number', value: lookupMcNum });
    const find = el('div', 'ss-lu-row');
    find.append(mc, onTap(el('button', '', 'Look up', { type: 'button' }), () => submitMcLookup(mc.value)));
    mc.addEventListener('keydown', (ev) => ev.key === 'Enter' && submitMcLookup(mc.value));
    const box = el('div', 'ss-lu-top');
    box.append(find, el('div', 'ss-lu-err'));
    return box;
  }
  function depthSection(host) {
    const n = String(loadSettings().msgDepth);
    const row = el('div', 'ss-set-depth', 'Newest messages');
    const count = el('span', '', n);
    row.append(count);
    const range = keepInside(el('input', 'ss-set-range', null, { type: 'range', min: '10', max: '90', step: '1', value: n, 'aria-label': 'How many of the newest messages to check' }), 'mousedown', 'click', 'keydown');
    range.addEventListener('input', () => {
      count.textContent = range.value;
      loadSettings().msgDepth = clampMsgDepth(range.value);
      saveSettings(loadSettings());
      stopTimers('depth');
      later('depth', 300, kickScan);
    });
    host.replaceChildren(row, range, el('p', 'ss-set-hint', 'Checks this many of the newest messages. 10 to 90. A message you open further up the thread is still checked.'));
  }
  function renderPanel(query) {
    const q = lower(query);
    quickSection(panelEl.querySelector('#ss-set-quick'));
    paintMcLookupBar();
    depthSection(panelEl.querySelector('#ss-set-ui'));
    Object.entries({ hwy: HWY_FIELD_META, c411: C411_FIELD_META }).forEach(([which, meta]) => {
      panelEl.querySelector('#ss-set-' + which).replaceChildren(...loadSettings()[which].map((item) => settingRow(which, item, meta[item.id], q)));
      paintSrcSection(which);
    });
  }
  function orgMcSection() {
    const need = orgMcNeeded();
    const box = el('div', need ? 'ss-org-box ss-org-box-need' : 'ss-org-box');
    const inp = keepInside(
      textInput('ss-org-mc', { inputmode: 'numeric', maxlength: '120', style: 'width:220px', 'aria-label': 'Your company MC number', value: need ? '' : loadIgnoreList().join(', '), placeholder: (need && loadOrgMc()) || '' }),
      'keydown'
    );
    const row = el('div', 'ss-org-row');
    row.append(el('b', '', 'MC:'), inp);
    const msg = el('div');
    inp.addEventListener('input', () => {
      const bad = /[^\d,;\s]/.test(inp.value);
      msg.className = bad ? 'ss-org-err' : '';
      msg.textContent = bad ? 'Numbers and commas only.' : '';
    });
    const list = el('div', 'ss-ign-list', null, { id: 'ss-ign-list' });
    renderIgnoreList(list);
    const intro = need
      ? 'Enter your company MC. This is important. Digits only  -  no "MC". You can add more MCs to ignore after it, separated by commas.'
      : "Ignored MCs. The first is your company's MC. We never show Highway/Carrier411 results for these numbers, in any email: your own sent mail, teammates, signatures and quoted replies. Separate several MCs with commas.";
    const signedOutNote =
      'Seeing "Retry" or "Sign in to Carrier411" on the bars? That means this browser is signed out of Highway or Carrier411 (or the site showed its security check). Sign in on that site and the results come back by themselves.';
    box.append(el('p', '', intro), row, msg, list, el('p', 'ss-set-hint ss-signout-note', signedOutNote));
    return box;
  }
  function openPanel() {
    shadeEl = el('div', 'ss-open', null, { id: 'ss-hwy-c411-shade' });
    shadeEl.addEventListener('mousedown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      closePanel();
    });
    panelEl = el('div', 'ss-open', null, { id: 'ss-hwy-c411-panel', role: 'dialog', 'aria-label': 'Highway and Carrier411 badge settings' });
    const head = el('div', 'ss-set-head');
    const notes = onTap(el('button', 'ss-notes-pill', 'Release notes', { type: 'button' }), () => {
      closePanel();
      showSsCallout('notes');
    });
    head.append(el('div', 'ss-set-title', 'Carrier check'), el('div', 'ss-set-ver', SCRIPT_VERSION), notes, onTap(el('button', 'ss-set-close', '\u00d7', { type: 'button', title: 'Close' }), closePanel));
    const search = textInput('ss-set-search', { placeholder: 'Search filters', 'aria-label': 'Search filters' });
    search.addEventListener('input', refreshPanel);
    const section = (id, title, site) => {
      const sec = el('div', 'ss-set-sec');
      const h = el('h3');
      if (site) h.append(logoImg(SITES[site].logo, ''), title, srcSwitch(site));
      else h.append(title);
      sec.append(h, el('div', '', null, { id }));
      return sec;
    };
    const flipPage = (cls, text) => onTap(el('button', cls, text, { type: 'button' }), () => panelEl.classList.toggle('ss-adv'));
    const body = el('div', 'ss-set-body ss-main-page');
    body.append(el('div', 'ss-set-sec', null, { id: 'ss-set-quick' }), search, section('ss-set-hwy', 'Highway', 'hwy'), section('ss-set-c411', 'Carrier411', 'c411'));
    if (orgMcNeeded()) search.before(orgMcSection());
    const advanced = el('div', 'ss-set-body ss-adv-page');
    advanced.append(flipPage('ss-adv-back', '\u2039 Back'), section('ss-set-ui', 'Emails to check'), ...(orgMcNeeded() ? [] : [orgMcSection()]));
    panelEl.append(head, lookupSection(), body, flipPage('ss-adv-open', 'Advanced \u203a'), advanced);
    document.documentElement.append(shadeEl, panelEl);
    paintLoginNotes();
    renderPanel('');
  }

  // ==== The settings button in Gmail's header, left of Gmail's own gear ====
  function findSettingsSlot() {
    const gear = document.querySelector('[aria-label="Settings"], [data-tooltip="Settings"], header svg.Xy, svg.Xy');
    const first = gear && (gear.closest('[aria-label="Settings"]') || gear.closest('[role="button"], button, a') || gear);
    // Climb to the row that holds more than one header button.
    for (let n = first; n?.parentElement && n.parentElement !== document.body; n = n.parentElement) {
      const others = [...n.parentElement.children].filter((c) => c.id !== 'ss-hwy-c411-set-wrap' && c.offsetWidth >= 20 && c.offsetHeight >= 20);
      if (others.length >= 2) return n;
    }
    return first || null;
  }
  let buttonTries = 0;
  function injectSettingsBtn() {
    if (!document.getElementById('ss-hwy-c411-set-btn')) {
      const slot = findSettingsSlot();
      if (!slot) return buttonTries++ < 24 && later('button', 350, injectSettingsBtn);
      const btn = el('div', '', null, { id: 'ss-hwy-c411-set-btn', role: 'button', 'aria-label': 'Highway and Carrier411 badge settings', tabindex: '0' });
      btn.append(el('img', 'ss-set-icon', null, { src: SET_LOGO, alt: '', width: 50, height: 50, draggable: 'false' }));
      btn.addEventListener('keydown', (ev) => {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        ev.preventDefault();
        togglePanel();
      });
      // The tip says what the red number is for.
      bindHoverTip(btn, () => (isPaused() ? 'Paused  -  open settings to resume' : noticeReasons().join(' \u00b7 ') || 'Carrier check settings'));
      const wrap = el('div', '', null, { id: 'ss-hwy-c411-set-wrap' });
      wrap.append(btn);
      slot.before(wrap);
    }
    syncMcBadge();
    placeSsCallout();
  }
  function bindSettingsClicks() {
    const onButton = (ev) => {
      if (!ev.target.closest?.('#ss-hwy-c411-set-wrap')) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      if (ev.type !== 'click' && !ev.button) togglePanel();
    };
    ['pointerdown', 'mousedown', 'click'].forEach((t) => document.addEventListener(t, onButton, true));
    document.addEventListener('click', (ev) => panelEl && Date.now() - lastToggle >= 400 && !ev.target.closest?.('#ss-hwy-c411-panel, #ss-ss-callout, .ss-partial-pop') && closePanel(), true);
  }

  // ==== The yellow pop-up under the settings button: company MC setup, or release notes ====
  const ORG_MC_SNOOZE_KEY = 'ss_org_mc_snooze';
  // Release notes open by themselves once per version. They count as seen as soon as they show, however they are closed,
  // and a tab still running an older version cannot bring them back. After that: the button in the settings menu.
  const notesSeen = () => String(read(NOTES_VER_KEY, '')).localeCompare(SCRIPT_VERSION, 'en', { numeric: true }) >= 0;
  const markNotesSeen = () => notesSeen() || save(NOTES_VER_KEY, SCRIPT_VERSION);
  let calloutWatch = null;
  function hideSsCallout() {
    if (calloutWatch) calloutWatch.disconnect();
    calloutWatch = null;
    dropNode(document.getElementById('ss-ss-callout'));
  }
  function placeSsCallout() {
    const card = document.getElementById('ss-ss-callout');
    const r = card && document.getElementById('ss-hwy-c411-set-btn')?.getBoundingClientRect();
    if (!r?.width || !r.height) return;
    const [w, h, vw, vh] = [card.offsetWidth, card.offsetHeight, document.documentElement.clientWidth, document.documentElement.clientHeight];
    const gx = r.left + r.width / 2;
    const left = Math.max(8, Math.min(gx - 20, Math.max(vw - w - 8, gx - w + 28 - CARET_PX)));
    const below = r.bottom + 8 + h <= vh - 8 || r.top - 8 - h < 8;
    card.style.left = Math.round(left) + 'px';
    card.style.top = Math.round(below ? r.bottom + 8 : r.top - 8 - h) + 'px';
    const caret = card.querySelector('.ss-co-caret').style;
    caret.left = Math.min(w - 28, Math.max(10, Math.round(gx - left - CARET_PX))) + 'px';
    caret.top = below ? '-' + CARET_PX * 2 + 'px' : '100%';
    caret.borderBottomColor = below ? CALLOUT_BG : 'transparent';
    caret.borderTopColor = below ? 'transparent' : CALLOUT_BG;
  }
  function showSsCallout(kind) {
    hideSsCallout();
    if (!document.getElementById('ss-hwy-c411-set-btn')) return;
    const card = el('div', '', null, { id: 'ss-ss-callout' });
    const x = el('button', 'ss-co-x', '\u00d7', { type: 'button', 'aria-label': 'Dismiss' });
    card.append(el('div', 'ss-co-caret'), x);
    onTap(x, () => {
      if (kind === 'setup') save(ORG_MC_SNOOZE_KEY, Date.now());
      hideSsCallout();
    });
    if (kind === 'setup') card.append(...setupForm());
    else card.append(el('h4', '', SCRIPT_TITLE), el('div', 'ss-co-ver', 'Version ' + SCRIPT_VERSION), el('div', 'ss-co-body', RELEASE_NOTES));
    document.body.append(card);
    if (kind === 'notes') markNotesSeen();
    placeSsCallout();
    // Gmail's header moves while it loads.
    calloutWatch = new ResizeObserver(placeSsCallout);
    calloutWatch.observe(document.querySelector('[role="banner"]') || document.body);
    [280, 700].forEach((ms) => setTimeout(placeSsCallout, ms));
    setTimeout(() => card.querySelector('input')?.focus(), 50);
  }
  function setupForm() {
    const inp = keepInside(textInput('', { inputmode: 'numeric', maxlength: '8', 'aria-label': 'Your company MC number' }), 'keydown');
    const err = el('div', 'ss-co-err');
    const go = onTap(el('button', 'ss-co-go', 'Save', { type: 'button' }), () => {
      const raw = inp.value.replace(/\s+/g, '');
      err.textContent = !raw ? 'Enter your MC number.' : /\D/.test(raw) ? 'Numbers only.' : '';
      if (err.textContent) return;
      saveOrgMc(raw);
      syncMcBadge();
      markNotesSeen();
      hideSsCallout();
    });
    inp.addEventListener('keydown', (ev) => ev.key === 'Enter' && go.click());
    const row = el('div', 'ss-co-field');
    row.append(el('b', '', 'MC:'), inp);
    const why = 'Enter your broker MC (digits only). We will never show Highway or Carrier411 results for this number, so your own company is not treated as a carrier you are vetting.';
    return [el('h4', '', 'Your company MC'), el('div', 'ss-co-body', why), row, err, go];
  }
  function maybeShowCallout() {
    if (document.hidden || isPaused() || document.getElementById('ss-ss-callout') || !document.getElementById('ss-hwy-c411-set-btn')) return;
    if (!loadOrgMc()) {
      setOrgMcNeeded(true);
      syncMcBadge();
      const ago = Date.now() - (Number(read(ORG_MC_SNOOZE_KEY, 0)) || 0);
      if (ago < 0 || ago >= DAY / 2) showSsCallout('setup');
    } else if (!notesSeen()) later('notes', 600, () => document.hidden || isPaused() || notesSeen() || document.getElementById('ss-ss-callout') || showSsCallout('notes'));
  }

  // ==== On highway.com: click the MC on a carrier page to copy name, MCs and DOT ====
  function startHwyCopy() {
    if (!/^\/broker\//.test(location.pathname)) return;
    GM_addStyle('.ss-hwy-mc{color:#93c5fd!important;text-decoration:underline;cursor:pointer;font-weight:700;}');
    const apply = () => {
      const name = /^\/broker\/carriers\/\d+/.test(location.pathname) && squash(document.querySelector('h1.carrier-name')?.innerText);
      const mcSpan = name && [...document.querySelectorAll('[class*="gap-x-2"] > span')].find((s) => /^MC\s+\d+$/i.test(squash(s.textContent)));
      if (!mcSpan) return;
      const labels = [...mcSpan.parentElement.children].map((c) => squash(c.textContent));
      const mcs = uniq(labels.filter((t) => /^MC\b/i.test(t)).flatMap((t) => t.match(/\d+/g) || [])).map((d) => 'MC ' + d);
      const mcEl = [...mcSpan.parentElement.children].find((c) => /^MC\b/i.test(squash(c.textContent)));
      mcEl._ssClip = [name, ...mcs, ...labels.filter((t) => /^DOT\s+\d+$/i.test(t))].join('\n');
      if (mcEl.classList.contains('ss-hwy-mc')) return;
      mcEl.classList.add('ss-hwy-mc');
      mcEl.removeAttribute('title');
      const tip = 'Copy carrier info to clipboard';
      onTap(bindHoverTip(mcEl, tip), () => {
        clipText(mcEl._ssClip);
        flashCopied(mcEl, tip);
      });
    };
    const soon = () => document.hidden || later('hwycopy', 200, apply);
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('visibilitychange', soon);
    apply();
  }

  // ==== Start ====
  // Copying a selection that includes a bar copies clean text.
  function onCopy(ev) {
    const sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed || !ev.clipboardData) return;
    const at = sel.getRangeAt(0).commonAncestorContainer;
    if (!(at.nodeType === 3 ? at.parentNode : at).closest?.('.ss-intel-msg')) return;
    const box = el('div');
    box.append(sel.getRangeAt(0).cloneContents());
    ev.preventDefault();
    ev.clipboardData.setData('text/plain', box.textContent.replace(/[ \t\u00a0]{2,}/g, ' '));
    ev.clipboardData.setData('text/html', box.innerHTML);
  }
  function onVisibility() {
    if (document.hidden) {
      persistCaches();
      stopTimers('drain', 'paint');
      stopC411PaintWatch();
      closeCalloutIf(false);
      return armObserver();
    }
    if (isPaused()) {
      injectSettingsBtn();
      return armObserver();
    }
    kickScan();
    drainSoon();
    probeSessions(true);
    refreshC411WrapsFromCache();
    armC411PaintWatch();
    retryClickedC411();
    if (c411BackedOff()) retryAfterC411Backoff();
    else if (loginRefreshPending.c411 && session.c411 !== false) refreshOpenC411AfterLogin();
    if (loginRefreshPending.hwy && session.hwy) refreshOpenHwyAfterLogin();
  }
  function start() {
    if (/highway\.com$/i.test(location.hostname)) {
      startHwyPageHint();
      return startHwyCopy();
    }
    if (/carrier411\.com$/i.test(location.hostname)) return startC411PageHint();
    if (!document.body) return setTimeout(start, 300);
    ['hwy', 'c411'].forEach((s) => {
      const saved = String(read(SITES[s].key, ''));
      if (saved) session[s] = saved === '1';
    });
    resetHwyCacheOnUpdate();
    bindSettingsClicks();
    bindNavigation();
    if (!isPaused()) probeSessions();
    kickScan();
    armObserver();
    document.addEventListener('copy', onCopy, true);
    window.addEventListener('resize', () => {
      placeSsCallout();
      if (!isPaused()) reflowIntelToPane();
    });
    window.addEventListener('scroll', () => {
      noteScroll();
      placeSumSoon();
    }, { capture: true, passive: true });
    ['hashchange', 'popstate'].forEach((t) => window.addEventListener(t, kickScan));
    document.addEventListener('click', (ev) => {
      if (isPaused()) return injectSettingsBtn();
      if (ev.target.closest?.('tr.zA')) kickScan();
      if (clickExpands(ev.target)) kickExpandScan();
    }, true);
    document.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape') return;
      if (lookupMcNum) closeMcLookup();
      else closePanel();
    });
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', () => isPaused() || probeSessions(true));
    setInterval(() => {
      if (document.hidden || isPaused()) return;
      if (dropYesterday()) applyUiMode();
      if (signedOut('hwy') || signedOut('c411')) probeSessions();
    }, PROBE_FAST_MS + 1000);
  }
  start();
})();
