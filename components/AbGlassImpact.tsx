"use client";

/** Deterministic decorative glass crack. Does not intercept input or damage page content. */
const cracks=[
 "M800 355 L758 322 726 264 681 237 643 155 598 110 556 0", "M800 355 L742 359 694 390 611 377 525 417 443 409 339 464 227 440 110 506 0 482",
 "M800 355 L792 302 816 250 788 185 817 107 804 0", "M800 355 L844 315 882 300 920 242 973 230 1000 195",
 "M800 355 L860 370 904 424 970 451 1000 498", "M800 355 L819 412 790 475 829 527 810 615 844 667",
 "M800 355 L736 406 716 463 651 503 621 570 541 667", "M800 355 L778 340 763 341 742 359 756 381 788 383 819 412 845 393 860 370 843 345 844 315 812 310 792 302 781 323 778 340",
 "M726 264 L680 283 633 264 586 284 520 254 454 263 400 205", "M694 390 L667 445 605 474 563 535 500 568 431 667",
 "M643 155 L590 159 538 122 475 130 402 68 333 0", "M788 185 L739 160 732 103 692 56 684 0",
 "M882 300 L868 242 889 193 866 135 900 48 891 0", "M904 424 L916 481 886 542 928 603 963 667",
 "M716 463 L677 448 657 414 611 377 577 329 525 310 477 263", "M819 412 L854 440 857 485 886 542", "M525 417 L486 362 431 348 386 295 310 266 243 196 150 175 78 90 0 72",
 "M339 464 L300 534 245 548 189 611 111 667", "M920 242 L900 213 916 170 973 149 1000 108",
 "M800 355 L788 338 805 323 822 340 814 363 795 373 780 356 788 338", "M756 381 L748 423 716 463", "M844 315 L850 273 816 250",
];
const shards=["800,355 774,342 758,322 781,323","800,355 843,345 860,370 814,363","800,355 788,383 756,381 742,359","800,355 819,412 845,393 860,370","726,264 681,237 680,283 633,264","904,424 970,451 916,481","716,463 651,503 677,448"];
export default function AbGlassImpact({point={x:.8,y:.53}}:{point?:{x:number;y:number}}){return <svg className="ab-cracked-glass" viewBox="0 0 1000 667" preserveAspectRatio="none" aria-hidden="true">
    <defs><radialGradient id="ab-impact-glow"><stop stopColor="#b7f9ff" stopOpacity=".42"/><stop offset="1" stopColor="#32d8ff" stopOpacity="0"/></radialGradient></defs>
    <g transform={`translate(${point.x*1000} ${point.y*667}) scale(1.35) translate(-800 -355)`}>
    <circle className="ab-impact-flash" cx="800" cy="355" r="145" fill="url(#ab-impact-glow)"/>
    <circle className="ab-impact-wave" cx="800" cy="355" r="82" fill="none" stroke="#a0f8ff" strokeWidth="2"/>
    <g className="ab-glass-shards">{shards.map((p,i)=><polygon key={p} points={p} style={{animationDelay:`${.77+i*.024}s`}}/>)}</g>
    <g className="ab-glass-lines">{cracks.map((d,i)=><path key={d} d={d} pathLength="1" style={{animationDelay:`${.78+(i%6)*.024}s`}}/>)}</g>
    <circle className="ab-impact-center" cx="800" cy="355" r="5"/>
    </g>
</svg>}
