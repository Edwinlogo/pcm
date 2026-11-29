// Caché pre-geocodificada de ubicaciones conocidas (lat, lng)
// Las ubicaciones nuevas agregadas en Google Sheets se geocodifican automáticamente en vivo y se guardan en localStorage.
const PRECOMPUTED_GEOCODES = {
  "0 blanding blvd middleburg, fl 32068": [
    30.1055,
    -81.82739
  ],
  "1 flashes avenue, hilliard, fl 32046": [
    30.68694,
    -81.92721
  ],
  "1 foundation drive - savannah, ga 31408": [
    32.10003,
    -81.14037
  ],
  "1000 sawgrass village dr, ponte vedra beach, fl 32082, ee. uu.": [
    30.20684,
    -81.38161
  ],
  "101 old haw creek rd bunnell, fl": [
    29.45724,
    -81.2627
  ],
  "1012 edgewood ave. s. jacksonville fl 32205": [
    30.31183,
    -81.71816
  ],
  "1022 blanding blvd, orange park, fl 32065": [
    30.13587,
    -81.77925
  ],
  "1035 talleyrand ave. jacksonville, fl 32206": [
    30.33637,
    -81.63002
  ],
  "1065 belle terre blvd. palm coast, florida 32110": [
    29.473,
    -81.22233
  ],
  "1075 county road 225 green cove springs, fl 32043": [
    30.00461,
    -81.70872
  ],
  "1101 wp ball blvd sanford, fl 32771": [
    28.79796,
    -81.33795
  ],
  "11012 n. williams street dunnellon, fl 34431": [
    29.06325,
    -82.45579
  ],
  "1117 n orlando ave, winter park, fl 32789": [
    28.60787,
    -81.36554
  ],
  "11310 us-301 belleview, fl 34420": [
    29.05699,
    -82.05065
  ],
  "120 contrail ct, st johns, fl 32259, ee. uu.": [
    30.05343,
    -81.6305
  ],
  "122 cypress point parkway palm coast, florida 32164": [
    29.5494,
    -81.23196
  ],
  "1231 bonita blvd the villages, florida 32162": [
    28.88114,
    -81.98138
  ],
  "127 n oregon st, sanford, fl 32771, ee. uu.": [
    28.81473,
    -81.3386
  ],
  "127 stone mason way, ponte vedra, fl 32081": [
    30.12303,
    -81.43512
  ],
  "1270 n tomoka farms rd, daytona beach, fl 32124, ee. uu.": [
    29.2079,
    -81.10069
  ],
  "12911 atlantic blvd. jacksonville, florida": [
    30.32008,
    -81.4692
  ],
  "13611 normandy boulevard, jacksonville, fl 32221": [
    30.2417,
    -81.90736
  ],
  "1410 nova road, holly hill, fl 32117": [
    29.23298,
    -81.05493
  ],
  "1415 third creek road, knoxville, tn 37921": [
    35.96098,
    -83.99297
  ],
  "1435 atlantic boulevard jacksonville, florida 32207": [
    30.30515,
    -81.6537
  ],
  "148 paul huff parkway nw cleveland, tn 37312": [
    35.20295,
    -84.84667
  ],
  "1486 solera terrace, jacksonville, fl 32211, ee. uu.": [
    30.33772,
    -81.55458
  ],
  "1501 e. stone dr. kingsport, tn 37664": [
    36.5489,
    -82.5227
  ],
  "15022 max leggett pkwy, jacksonville, fl 32211": [
    30.48226,
    -81.63877
  ],
  "1505 south 15th st fernandina beach, fl 32034": [
    30.65122,
    -81.45305
  ],
  "1517 faye road jacksonville, fl 32218": [
    30.44467,
    -81.60581
  ],
  "1520 cornerstone boulevard, daytona beach, fl 32117": [
    29.22079,
    -81.09422
  ],
  "1579 valley ridge blvd. nocatee, fl 32081": [
    30.10335,
    -81.44395
  ],
  "1677 southside boulevard jacksonville, florida 32216": [
    30.31518,
    -81.558
  ],
  "1785 s suncoast blvd homosassa, fl 34448": [
    28.83603,
    -82.57861
  ],
  "1839 north main street, jacksonville, fl 32206": [
    30.34624,
    -81.65342
  ],
  "1853 county rd 220, fleming island, fl 32003": [
    30.10162,
    -81.73166
  ],
  "18715 old cheney hwy orlando, fl 32820": [
    28.55222,
    -81.09861
  ],
  "1936 lpga blvd. daytona beach, fl 32117": [
    29.22693,
    -81.08836
  ],
  "200 w alexander st, plant city, fl 33563, ee. uu.": [
    27.98969,
    -82.12271
  ],
  "2000 highway 25e tazewell, tn 37879": [
    36.45991,
    -83.5683
  ],
  "2020 gunbarrel rd, suite 186 chattanooga, tn 37421": [
    35.03125,
    -85.15081
  ],
  "2211 n semoran blvd, orlando, fl 32807": [
    28.57219,
    -81.31003
  ],
  "2217 woodland blvd, deland, fl 32720": [
    28.98977,
    -81.30014
  ],
  "222 flagler ave, new smyrna beach, fl 32169, ee. uu.": [
    29.03869,
    -80.90109
  ],
  "22417 hancock ave, port charlotte, fl 33980, ee. uu.": [
    26.96729,
    -82.0757
  ],
  "2305 sw college rd, ocala, fl 34471": [
    29.17158,
    -82.16297
  ],
  "235 towerview drive, st. augustine, fl 32092": [
    29.98569,
    -81.4803
  ],
  "2415 tomoka landfill road, port orange, fl 32128": [
    29.12827,
    -81.09405
  ],
  "2480 monument road, jacksonville, fl": [
    30.35833,
    -81.50375
  ],
  "25 state road 13, saint johns,fl 32259": [
    30.12766,
    -81.6237
  ],
  "2501 s ridgewood ave, south daytona, fl 32119": [
    29.16353,
    -80.99706
  ],
  "2669 fl-44 new smyrna beach, fl 32168": [
    29.01314,
    -80.97794
  ],
  "2688 firestone rd, jacksonville, fl 32210, ee. uu.": [
    30.27037,
    -81.76452
  ],
  "2688 john anderson dr ormond bch., fl 32176": [
    29.3588,
    -81.07806
  ],
  "2769 conroy rdorlando, fl 32839, ee. uu": [
    28.48902,
    -81.4275
  ],
  "2818 macedonia road, cary, nc 27518": [
    35.74816,
    -78.73806
  ],
  "2905 david walker dr, eustis, fl 32726": [
    28.82372,
    -81.70135
  ],
  "2911 sw 31st terrace, gainesville, fl 32608": [
    29.62593,
    -82.36809
  ],
  "299 atlantic blvd, atlantic beach, fl 32233": [
    30.32486,
    -81.39655
  ],
  "300 wilmette ave. ormond beach, fl 32174": [
    29.2907,
    -81.0686
  ],
  "303 w landstreet rd, orlando, fl 32824": [
    28.43899,
    -81.38196
  ],
  "3150 fort henry dr kingsport, tn 37664": [
    36.50978,
    -82.51684
  ],
  "327 north orange ave. green cove springs, fl 32043": [
    29.99589,
    -81.68066
  ],
  "330 south illinois ave oak ridge, tn 37830": [
    36.00561,
    -84.2536
  ],
  "3350 laurel ridge ave, ruskin, fl 33570": [
    27.72698,
    -82.38784
  ],
  "336 south halifax drive, ormond beach, volusia county, florida": [
    29.28102,
    -81.04166
  ],
  "3405 atlantic blvd, jacksonville, fl 32207": [
    30.30636,
    -81.63036
  ],
  "3405 international golf pkwy st augustine, fl 32092": [
    29.96568,
    -81.4809
  ],
  "3412 university blvd n, jacksonville, fl 32211, ee. uu.": [
    30.36015,
    -81.61095
  ],
  "35.770559, -83.532315": [
    35.77056,
    -83.53231
  ],
  "351 ne franklin street lake city, florida 32055": [
    30.19362,
    -82.63301
  ],
  "3526 bristol highway johnson city, tn 37601": [
    36.37409,
    -82.37192
  ],
  "3619 toledo rd. jacksonville fl 32217": [
    30.24875,
    -81.62405
  ],
  "370 zoo parkway jacksonville, fl 32218": [
    30.40398,
    -81.64377
  ],
  "37516 oxford st. hilliard fl 32046": [
    30.69242,
    -81.92385
  ],
  "38 bluebird lane, palm coast, fl 32164": [
    29.50268,
    -81.1953
  ],
  "3gc5+m95 st johns, florida, ee. uu.": [
    30.0815,
    -81.54774
  ],
  "3p58+vpv deland, florida, ee. uu.": [
    29.02809,
    -81.29927
  ],
  "4-6 medical ct, palm coast, fl 32164": [
    29.48099,
    -81.19439
  ],
  "400-498 avocado ave, sanford, fl 32771": [
    28.8094,
    -81.28027
  ],
  "4000 sr 46 sanford, fl 32771": [
    28.78747,
    -81.21582
  ],
  "4075 jones branch road, jacksonville, fl 32219": [
    30.37159,
    -81.7645
  ],
  "4294 co rd 218 middleburg, fl 32068": [
    30.06336,
    -81.89348
  ],
  "435 citrona drive, fernandina beach, florida 32034": [
    30.66246,
    -81.44605
  ],
  "4355 hwy us 1 n bunnell, fl 32110": [
    29.42047,
    -81.21188
  ],
  "445 john anderson drive, ormond beach, fl 32176": [
    29.30038,
    -81.05258
  ],
  "4500 hwy 40 ocala, fl 34482": [
    29.18466,
    -82.19545
  ],
  "4560 race track road, saint johns, fl 32259": [
    30.10065,
    -81.53438
  ],
  "4701 se maricamp rd ocala, fl 34480": [
    29.14806,
    -82.06962
  ],
  "4807 s. atlantic ave ponce inlet, fl": [
    29.08921,
    -80.92939
  ],
  "50 silver forest dr., st. augustine, fl 32092": [
    30.01623,
    -81.50943
  ],
  "501 ne 1st ave, ocala, fl 34470, ee. uu. 501 ne 1st ave. ocala, fl 34470": [
    29.1917,
    -82.13588
  ],
  "5014 bartram rd, jacksonville, fl 32207, ee. uu.": [
    30.30016,
    -81.60266
  ],
  "532 riverside ave, jacksonville, fl 32202": [
    30.32013,
    -81.67658
  ],
  "545 a1a north ponte vedra beach, fl 32082": [
    30.22302,
    -81.3824
  ],
  "5585 e county line rd, wesley chapel, fl 33544": [
    28.16876,
    -82.3725
  ],
  "57 old kings road, palm coast, fl 32137": [
    29.55377,
    -81.2114
  ],
  "5845 state rte 100, palm coast, fl 32164, ee. uu.": [
    29.47497,
    -81.19719
  ],
  "5862 n ocean shore blvd, palm coast, fl 32137, ee. uu.": [
    29.61596,
    -81.20394
  ],
  "5950 nw 77th ct, miami, fl 33166, ee. uu.": [
    25.828,
    -80.323
  ],
  "604 3rd street n jacksonville beach, fl 32250": [
    30.29388,
    -81.39325
  ],
  "6239 state road 21 keystone heights, fl 32656": [
    29.84752,
    -81.96159
  ],
  "6300 laurel island parkway, kingsland, ga 31548": [
    30.81898,
    -81.64737
  ],
  "6305 old kings road, jacksonville, fl 32254": [
    30.37234,
    -81.74664
  ],
  "6400 brooks bartram dr. jacksonville, fl 32258": [
    30.13419,
    -81.5351
  ],
  "6525 normandy blvd, jacksonville, fl 32205, ee. uu.": [
    30.30628,
    -81.75292
  ],
  "6760 14th street west bradenton, fl 34207": [
    27.42083,
    -82.57603
  ],
  "699 s nova rd ormond beach, fl 32174": [
    29.26372,
    -81.07663
  ],
  "711 w fairbanks ave, winter park, fl 32789, ee. uu.": [
    28.59324,
    -81.35847
  ],
  "741 blanding blvd. orange park, fl 32065": [
    30.14548,
    -81.75981
  ],
  "7424 e colonial dr, orlando, fl 32807": [
    28.56781,
    -81.2864
  ],
  "7550 se bridge rd, hobe sound, fl 33455": [
    27.04797,
    -80.15402
  ],
  "78gp+gr9 citrus ridge, florida, ee. uu.": [
    28.34673,
    -81.64825
  ],
  "791 west elk ave elizabethton, tn 37643": [
    36.35137,
    -82.23975
  ],
  "7950 sw 74th st. ocala, fl 34481": [
    29.11258,
    -82.25167
  ],
  "7cmg+8q3 celebration, florida, ee. uu.": [
    28.31854,
    -81.54239
  ],
  "800 prudential dr | jacksonville fl 32207": [
    30.31533,
    -81.6641
  ],
  "8125 bayberry road jacksonville, fl 32256": [
    30.2231,
    -81.5824
  ],
  "85-86 rialto place melbourne, fl 32901": [
    28.0906,
    -80.62329
  ],
  "8527 us-301 n wildwood, fl 34785": [
    28.79988,
    -82.05795
  ],
  "866 lake howell rd, maitland, fl 32751": [
    28.63936,
    -81.32333
  ],
  "890 u.s.highway 1, ormond beach, fl 32174": [
    29.30105,
    -81.09025
  ],
  "895 palm valley rd ponte vedra, fl 32081": [
    30.09563,
    -81.44151
  ],
  "8985 lone star rd jacksonville, fl 32211": [
    30.33932,
    -81.55825
  ],
  "951 west state road 434 longwood, fl 32750": [
    28.69889,
    -81.36073
  ],
  "96mw+x6v cocoa, florida, ee. uu.": [
    28.35586,
    -80.72776
  ],
  "985 fl-206, st. augustine, fl 32086, ee. uu.": [
    29.7568,
    -81.28662
  ],
  "a1a north ponte vedra beach, fl 32082": [
    30.20195,
    -81.38019
  ],
  "airport center dr & new berlin road, jacksonville, fl 32218": [
    30.47321,
    -81.60722
  ],
  "blanding boulevard orange park, clay county, florida": [
    30.18926,
    -81.73925
  ],
  "buckfield circle & stillwood pines blvd, jacksonville, fl, jacksonville, fl 32256": [
    30.24966,
    -81.50683
  ],
  "bunnell, fl": [
    29.46648,
    -81.26411
  ],
  "city of ocala": [
    29.18931,
    -82.13779
  ],
  "clarcona ocoee rd & n. lakewood ave. , ocoee, florida 34761": [
    28.59074,
    -81.5426
  ],
  "clermont, fl": [
    28.55527,
    -81.77045
  ],
  "daytona beach fl 32124": [
    29.19393,
    -81.11389
  ],
  "deland, florida": [
    29.02809,
    -81.29927
  ],
  "dobbins air reserve base, ga": [
    33.91926,
    -84.51044
  ],
  "edgewater, florida 32132": [
    28.97424,
    -80.9149
  ],
  "fl-16 & woodlawn rd florida 32084, ee. uu.": [
    29.91634,
    -81.36081
  ],
  "fleming island, florida 32003": [
    30.09525,
    -81.71309
  ],
  "fruit cove, fl": [
    30.10461,
    -81.62695
  ],
  "fv75+cq flagler beach, florida, ee. uu.": [
    29.47597,
    -81.12485
  ],
  "gainesville, fl": [
    29.65198,
    -82.32502
  ],
  "gate parkway jacksonville, fl. 32216": [
    30.26014,
    -81.55629
  ],
  "hillpointe way, palm coast, fl 32135": [
    29.55264,
    -81.23369
  ],
  "hp97+3cj azalea park, florida, ee. uu.": [
    28.54317,
    -81.30084
  ],
  "hqwq+jxc university, florida, ee. uu.": [
    28.06736,
    -82.42734
  ],
  "hudson, fl": [
    28.36419,
    -82.69546
  ],
  "indian river blvd": [
    27.69104,
    -80.40763
  ],
  "jacksonville, fl": [
    30.32597,
    -81.65676
  ],
  "jjjp+65h gainesville, florida, ee. uu.": [
    29.65198,
    -82.32502
  ],
  "lady lake, florida": [
    28.91532,
    -81.92241
  ],
  "lake city, fl": [
    30.18865,
    -82.63715
  ],
  "lakeland, fl": [
    28.04415,
    -81.94897
  ],
  "lauderdale, fl": [
    26.12416,
    -80.14359
  ],
  "lecanto, fl": [
    28.8517,
    -82.48679
  ],
  "lehigh acres, fl": [
    26.61108,
    -81.63416
  ],
  "miramar beach, fl": [
    30.37513,
    -86.36349
  ],
  "mosaic subdivision daytona beach, fl 32119": [
    29.19714,
    -81.1294
  ],
  "ne corner s amelia ave & e howry ave deland, fl 32724": [
    29.02631,
    -81.29923
  ],
  "orlando, fl": [
    28.53833,
    -81.37888
  ],
  "orlando, florida": [
    28.53833,
    -81.37888
  ],
  "ormond beach": [
    29.27748,
    -81.04176
  ],
  "palm coast, fl": [
    29.58225,
    -81.21491
  ],
  "panama city beach, fl": [
    30.2305,
    -85.88934
  ],
  "pappy road saint johns, fl 32259": [
    30.07222,
    -81.49132
  ],
  "paradise regional recreation center, 1403 paradise dr, lady lake, fl 32159, ee. uu.": [
    28.94806,
    -81.95062
  ],
  "perrine, fl": [
    25.60511,
    -80.35366
  ],
  "ponte vedra beach, fl": [
    30.24281,
    -81.38282
  ],
  "ponte verda, fl": [
    30.22746,
    -81.38008
  ],
  "port charlotte, fl": [
    26.98188,
    -82.10108
  ],
  "progress parkway, morristown, tn 37813": [
    36.14178,
    -83.28771
  ],
  "punta gorda, fl": [
    26.93165,
    -82.04102
  ],
  "saint elizabeth way, saint johns, fl 32259": [
    30.07252,
    -81.49739
  ],
  "sanford, fl": [
    28.80079,
    -81.27304
  ],
  "sr434 & michael blake blvd. winter springs, fl 32708": [
    28.69883,
    -81.2576
  ],
  "st augustine, fl": [
    29.896,
    -81.31671
  ],
  "st john parkway sanford, fl 32771": [
    28.80468,
    -81.30764
  ],
  "st johns, fl": [
    30.0815,
    -81.54774
  ],
  "st. johns county, florida": [
    29.91222,
    -81.40986
  ],
  "st. johns, fl": [
    30.0815,
    -81.54774
  ],
  "suwanee fire station 2 11572 cr 252 mcalpin, florida": [
    30.17319,
    -82.9858
  ],
  "terrell pappy road, saint johns, fl 32259": [
    30.06741,
    -81.50375
  ],
  "town center blvd., palm coast, fl 32164": [
    29.49159,
    -81.19501
  ],
  "us-1, fort pierce, fl 34982": [
    27.36235,
    -80.3259
  ],
  "winter garden, fl": [
    28.56512,
    -81.58901
  ],
  "winter park, fl": [
    28.60025,
    -81.33882
  ]
};
