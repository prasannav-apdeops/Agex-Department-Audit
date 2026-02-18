import { Component, OnInit, ElementRef, Input, SimpleChanges } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';
import { TranslateService } from '@ngx-translate/core';
import { DrawerSelectEvent } from '@progress/kendo-angular-layout';
import { BreadCrumbItem } from '@progress/kendo-angular-navigation';
import { filter } from 'rxjs/operators';
import { SharedService } from '../services/shared.service';

@Component({
  selector: 'ews-side-navbar',
  templateUrl: './side-navbar.component.html',
  styleUrls: ['./side-navbar.component.scss']
})
export class SideNavbarComponent implements OnInit {
  //@Input() sharedData;
  sharedData: string;
  public items: Array<any> = [];
  public parentPath: string;
  public expanded = false;
  public showArrow: boolean = false;
  public breadCrumbItem: BreadCrumbItem;
  langView = '';

  constructor(private router: Router, private elementRef: ElementRef, private activatedRoute: ActivatedRoute,
    private translate: TranslateService, private sharedService: SharedService) {

    // }else{
    //   this.items = this.items.filter(item => (item.level == 0 || item.level == 1));
    // }


    //load bread crumb items
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(event => {
        this.breadCrumbItem = {
          "text": this.activatedRoute.snapshot.firstChild.data['breadcrumb'],
          "title": this.activatedRoute.snapshot.firstChild.routeConfig.path
        }
      }
      );
    this.removeRestrictedMenuItems();

  }
  ngOnChanges(changes: SimpleChanges) {
    console.log('changes', changes)
  }
  addItem(val) {
    this.sharedData = val;
    this.items = this.mapItems(this.router.config);
    this.items = this.items.filter(item => (item.level == 0 || item.level == 1) && item.module == this.sharedData);
    this.removeRestrictedMenuItems();
  }
  ngOnInit() {
    // this.items = this.mapItems(this.router.config);
    // //this.items = this.items.filter(item => (item.level == 0 || item.level == 1));
    // this.items = this.items.filter(item => (item.level == 0 || item.level == 1) && item.module == this.sharedData);
    // this.sharedService.currentLangInfo.subscribe(lang => { this.langView =  lang });
  }

  mouseEnter() {

    if (this.item && this.item.level == 0)
      this.removeAllChildren();

    let index = 0;
    this.items.forEach(item => {
      this.itemIndex = index++;
      if (item.expanded) {
        this.parentPath = item.path;
        //this.addChildren(item.children);
        return true;
      }
    });
    this.expanded = true;

    /**select parent item**/
    /*   let index1 = 0;
      this.items.forEach(item => {
        if (item.text=="PD") {
          this.items[index1].selected = true;
          //return true;
        }else{
          this.items[index1].selected = false;
        }
        index1++;
      }); */

    //this.items[3].cssClass='k-state-selected'];

  }
  mouseLeave() {
    this.removeAllChildren();
    this.expanded = false;
    this.showArrow = true;
    /**select parent item**/
    let index = 0;
    this.items.forEach(item => {
      if (item.selected) {
        this.items[index].selected = true;
        return true;
      }
      index++;
    });
  }

  itemIndex;
  item;

  public onSelect(ev: DrawerSelectEvent): void {
    //this.router.navigate([ev.item.path]);//added for testing need to remove

    /**if CRM is clicked then open it in new tab**/
    if (ev.item.text == "CRM") {
      window.open('../CRM/', '_blank');
    }

    if (ev.item.level == 0) {
      this.parentPath = ev.item.path;
      this.removeAllChildren();
    }

    // if(ev.item.level==1)
    //   this.router.navigate([ this.parentPath]);

    if (ev.item.level == 1)
      this.router.navigate([ev.item.path]);

    /**added for navigating only one parent path is available**/
    if (ev.item.level == 0 && ev.item.child == false) {
      this.router.navigate([this.parentPath]);
    }

    this.item = this.items.find((e, index) => {
      this.itemIndex = index;
      return e.text === ev.item.text;
    });

    if (this.item.level == 0) {
      (this.item.expanded == "true") ? (this.item.expanded = false) : (this.item.expanded = true);
      this.item.expanded ? this.addChildren(this.item.children) : '';
      this.setItemsExpandedStatus();
    }

    this.selectItem();
  }

  public addChildren(children) {
    if (children)
      this.items.splice(this.itemIndex + 1, 0, ...children);
  }

  public removeChildren(children: Array<any>) {
    this.items.splice(this.itemIndex + 1, children.length);
  }

  public removeAllChildren() {
    this.items = this.items.filter(item => item.level != 1);
  }

  public setItemsExpandedStatus() {
    if (this.item.level == 0) {
      this.items = this.items.map(item => {
        if (this.item.text != item.text)
          item.expanded = false
        return item;
      });
      this.items[this.itemIndex].expanded = this.item.expanded;
    }
  }

  public selectItem() {
    let index = 0;
    let selectedItemIndex;
    this.items = this.items.map(item => {
      if (this.item.text != item.text) {
        item.selected = false
      } else {
        selectedItemIndex = index;
      }
      index++;
      return item;
    });
    this.items[selectedItemIndex].selected = true;

    /* For select the parent value start */
    this.items.map(parentdata => {
      if (parentdata.expanded && parentdata.children) {
        parentdata.children.forEach(element => {
          if (element.selected) {
            parentdata.selected = true;
          }
        });
      }
    })
    /* For select the parent value  end*/
  }

  public mapItems(routes: any[], path?: string): any[] {
    return routes.map(item => {
      return {
        text: item.text,
        icon: item.icon,
        level: item.level,
        child: item.child,
        path: item.path ? item.path : '',
        children: item.children,
        expanded: item.expanded,
        expectedRoles: item.data ? item.data.expectedRoles : '',
        module: item.module
      };
    });
  }

  public removeRestrictedMenuItems() {
    let helper = new JwtHelperService();
    let token = sessionStorage.getItem('oauth-access-token');
    const tokenPayload = helper.decodeToken(token);

    this.items = this.items.filter(item => {
      return this.hasAccess(tokenPayload.authorities, item.expectedRoles);
    })
  }

  public userRoles:any;

  public hasAccess(authorities: Array<string>, expectedRoles: Array<string>) {
    this.userRoles = authorities;
    let hasRole: boolean = false;
    if (expectedRoles) {
      expectedRoles.forEach(role => {
        if (authorities.includes(role)) {
          hasRole = true;
        }
      });
    } else {
      hasRole = false;
    }
    this.filterMenuData();
    return hasRole;
  }

  filterMenuData() {
    this.items = this.items.filter(menuItem => {
      if (menuItem.expectedRoles.some((role:any) => this.userRoles.includes(role))) {
        if (menuItem.children) {
          menuItem.children = menuItem.children.filter(child => 
            child.data.expectedRoles.some((role:any) => this.userRoles.includes(role))
          );
        }
        return true;
      }
      return false;
    });
  }
  onItemClick(e) {

    if (e.text == "Log Out") {
      //this.logout.emit(false);
    }
  }
  updateMenuItem(textInfo: any) {
    return this.translate.instant(textInfo);
  }

}
