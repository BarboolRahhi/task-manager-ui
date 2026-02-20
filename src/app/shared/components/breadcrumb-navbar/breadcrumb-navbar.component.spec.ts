import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BreadcrumbNavbarComponent } from './breadcrumb-navbar.component';
import { RouterTestingModule } from '@angular/router/testing';

describe('BreadcrumbNavbarComponent', () => {
  let component: BreadcrumbNavbarComponent;
  let fixture: ComponentFixture<BreadcrumbNavbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BreadcrumbNavbarComponent, RouterTestingModule]
    })
      .compileComponents();

    fixture = TestBed.createComponent(BreadcrumbNavbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
