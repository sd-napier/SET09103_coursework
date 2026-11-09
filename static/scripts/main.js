
"use strict";

import { BarChart } from './barchart.js';
import { BubbleChart } from './bubblechart.js';

let data1 = [{k:'key1',v:400},{k:'key2',v:300},{k:'key3',v:200}];
let data2 = [{k:'catA',v:63},{k:'catB',v:54},{k:'catC',v:98},{k:'catD',v:87}];

let barchart1 = new BarChart('div#bar1', 800, 500);
let bubblechart1 = new BubbleChart('div#bubble1', 600, 400);

let bubbleData = data2.map(d => {
    return {
        x: d.v * 5,
        y: 200,
        r: 20
    };
});



barchart1.render(data1);
bubblechart1.render(bubbleData);