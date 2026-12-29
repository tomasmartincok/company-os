/* Explicitly enabled sandbox. Its fictional records never join the user's catalog. */
(function (root) {
  'use strict';
  root.CompanyDemo = function () {
    const cards=[];
    for (const [id,label,owner,person,backup] of [
      ['obchod','Obchod','obchodnik','Petra','Marek'],['vyroba','Výroba','technik','Ján','Eva'],
      ['vedenie','Vedenie','veduci','Marek','Petra'],['ekonomika','Ekonomika','ekonom','Eva','']
    ]) {
      cards.push({kind:'department',id,label,owner});
      cards.push({kind:'role',id:owner,label:({obchodnik:'Obchodníčka',technik:'Technik',veduci:'Vedúci',ekonom:'Ekonómka'})[owner],
        department:id, person,backup:backup||null});
    }
    for (const [id,label,owner,authority,location] of [
      ['dopyt','Dopyt zákazníka','obchodnik','Požadované množstvo','CRM'],
      ['cennik','Cenník služieb','veduci','Schválené jednotkové ceny','Firemný disk'],
      ['ponuka','Schválená ponuka','veduci','Dohodnuté podmienky','CRM'],
      ['objednavka','Objednávka','obchodnik','Potvrdený rozsah','ERP'],
      ['protokol','Odovzdávací protokol','technik','Prevzaté práce','Firemný disk'],
      ['faktura','Faktúra','ekonom','Vyúčtovanie','ERP'],
      ['dodatok','Dodatok','veduci','Dodatočné práce','CRM']
    ]) cards.push({kind:'source',id,label,owner,authority,location,sensitivity:id==='faktura'?'sensitive':'internal',verified:'2026-12-01',access:'read'});
    for (const id of ['crm','erp']) cards.push({kind:'tool',id,label:id.toUpperCase(),owner:id==='crm'?'obchodnik':'ekonom',
      sensitivity:'internal',verified:'2026-12-01',access:'read',location:'Interná aplikácia'});
    const models=[];
    function process(id,title,department,role,approver,consumes,output,tool,params) {
      const context={department,responsible_role:role,executor_role:role,approver_role:approver,consumes,produces:[output],tools:[tool]};
      if (id==='ponuka') context.ai_employee='nina';
      models.push({process:{id,title,owner:role,category:'Ukážka'},context,
        nodes:[{human:true}],automation:{
          current_level:'L1',target_level:'L2',monthly_volume:40,minutes_current:30,minutes_assisted:10,
          exceptions_percent:25,maintenance_hours_month:1,hourly_rate:25,monthly_cost:25,setup_cost:1200,
          repeatability:5,rules_clarity:4,data_readiness:4,business_value:5,implementation_ease:4,
          human_approval:true,risk:'medium',evidence:'estimated',...params
        }});
    }
    process('ponuka','Príprava ponuky','obchod','obchodnik','veduci',['dopyt','cennik'],'ponuka','crm',{});
    process('objednavka','Prijatie objednávky','obchod','obchodnik','obchodnik',['ponuka'],'objednavka','crm',
      {monthly_volume:20,minutes_current:15,minutes_assisted:7,rules_clarity:3,exceptions_percent:20});
    process('odovzdanie','Odovzdanie zákazky','vyroba','technik','veduci',['objednavka'],'protokol','erp',
      {current_level:'L2',monthly_volume:20,minutes_current:30,minutes_assisted:18,exceptions_percent:20,
        evidence:'measured',actual_hours_saved:2,actual_net:25,measured_on:'2026-12-01',implementation_ease:3});
    process('fakturacia','Fakturácia','ekonomika','ekonom','veduci',['objednavka','protokol'],'faktura','erp',
      {risk:'high',monthly_volume:20,minutes_current:25,minutes_assisted:10,exceptions_percent:5,setup_cost:900});
    process('dodatok','Príprava dodatku','obchod','obchodnik','veduci',['cennik','objednavka'],'dodatok','crm',
      {monthly_volume:5,exceptions_percent:60,rules_clarity:1,data_readiness:null,minutes_assisted:28});
    return root.CompanyAnalysis.build(models,cards,[{id:'nina',name:'Nina',role:'Copywriterka'}],true);
  };
})(globalThis);
