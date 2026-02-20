import { Injectable, signal } from '@angular/core';
import {
    ActivatedRoute,
    NavigationEnd,
    Router,
    Data,
} from '@angular/router';
import { filter } from 'rxjs/operators';
import { BreadcrumbItem } from 'src/app/shared/components/breadcrumb-navbar/breadcrumb-item';

@Injectable({
    providedIn: 'root',
})
export class BreadcrumbService {
    breadcrumbs = signal<BreadcrumbItem[]>([]);

    constructor(private router: Router, private activatedRoute: ActivatedRoute) {
        // Initial load
        this.updateBreadcrumbs();

        // On subsequent navigations
        this.router.events
            .pipe(filter((event) => event instanceof NavigationEnd))
            .subscribe(() => {
                this.updateBreadcrumbs();
            });
    }

    private updateBreadcrumbs() {
        const root = this.activatedRoute.root;
        const breadcrumbs = this.createBreadcrumbs(root);
        this.breadcrumbs.set(breadcrumbs);
    }

    private createBreadcrumbs(
        route: ActivatedRoute,
        url: string = '',
        breadcrumbs: BreadcrumbItem[] = []
    ): BreadcrumbItem[] {
        const child = route.firstChild;

        if (child) {
            const routeURL: string = child.snapshot.url
                .map((segment) => segment.path)
                .join('/');

            let newUrl = url;
            if (routeURL !== '') {
                newUrl += `/${routeURL}`;
            }

            const label = child.snapshot.data['breadcrumb'];
            if (label) {
                const lastBreadcrumb = breadcrumbs[breadcrumbs.length - 1];
                // Check if the new breadcrumb is identical to the last one before pushing
                if (!lastBreadcrumb || lastBreadcrumb.name !== label || lastBreadcrumb.link !== newUrl) {
                    breadcrumbs.push({
                        name: label,
                        link: newUrl,
                        isActive: true,
                    });
                }
            }

            return this.createBreadcrumbs(child, newUrl, breadcrumbs);
        }

        // Mark the last breadcrumb as inactive (current page)
        if (breadcrumbs.length > 0) {
            breadcrumbs[breadcrumbs.length - 1].isActive = false;
        }

        return breadcrumbs;
    }
}
