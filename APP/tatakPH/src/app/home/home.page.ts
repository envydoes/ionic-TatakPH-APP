import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

interface Craft {
  name: string;
  description: string;
  origin: string;
  icon: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false
})
export class HomePage implements OnInit {
  featuredCrafts: Craft[] = [
    {
      name: 'Abaca Weaving',
      description: 'A traditional craft using fibers from the abaca plant to create durable baskets, bags, and mats. This ancient technique has been practiced for centuries in the Visayas and Mindanao regions.',
      origin: 'Visayas & Mindanao',
      icon: 'basket-outline'
    },
    {
      name: 'Banig Weaving',
      description: 'Handwoven sleeping mats made from dried palm leaves (tikog or buri). Each mat features intricate patterns and vibrant colors, representing different regional designs.',
      origin: 'Samar, Leyte, Mindanao',
      icon: 'grid-outline'
    },
    {
      name: 'Woodcarving',
      description: 'Filipino woodcarving showcases exceptional craftsmanship in creating bakya (wooden slippers), salakot (hats), and decorative pieces using indigenous hardwoods.',
      origin: 'Paete, Laguna & Baguio',
      icon: 'hammer-outline'
    },
    {
      name: 'Piña & Jusi Weaving',
      description: 'Delicate fabric weaving using pineapple fibers (piña) and silk (jusi) to create the elegant Barong Tagalog and traditional Filipino formal wear.',
      origin: 'Aklan & Iloilo',
      icon: 'shirt-outline'
    },
    {
      name: 'Bamboo Crafts',
      description: 'Versatile bamboo is transformed into functional and decorative items including furniture, musical instruments, and traditional fans (abaniko).',
      origin: 'Various regions',
      icon: 'leaf-outline'
    }
  ];

  constructor(private router: Router) { }

  ngOnInit() {
    console.log('Home page loaded with cultural content');
  }

  navigateTo(page: string) {
    this.router.navigate([`/${page}`]).catch(err => {
      console.log('Navigation error:', err);
    });
  }
}