import type { Metadata } from 'next'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

const SITE_URL = 'https://valeandmercer.co.uk'

export const metadata: Metadata = {
  title: 'Lettings and Sales Fees',
  description: 'Transparent Vale and Mercer fees for London lettings and residential sales. Tenant Find, Rent Collection and Full Management options, plus an optional Rent Guarantee Service, with no hidden charges.',
  alternates: { canonical: '/fees' },
}

const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
    { '@type': 'ListItem', position: 2, name: 'Lettings and Sales Fees', item: SITE_URL + '/fees' },
  ],
}

export default function FeesPage() {
  const tableStyle:React.CSSProperties = {width:'100%',borderCollapse:'collapse',fontSize:'13px',marginBottom:'20px'}
  const thStyle:React.CSSProperties = {padding:'10px 12px',textAlign:'left',background:'var(--border)',color:'var(--text)',fontWeight:500,borderBottom:'1px solid var(--border-strong)',fontSize:'12px'}
  const tdStyle:React.CSSProperties = {padding:'10px 12px',color:'var(--text-muted)',borderBottom:'0.5px solid var(--border)',verticalAlign:'top',lineHeight:1.7,fontSize:'13px'}
  const h2Style:React.CSSProperties = {fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:'22px',fontWeight:300,color:'var(--text)',marginBottom:'12px',marginTop:'0'}
  const h3Style:React.CSSProperties = {fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:'18px',fontWeight:300,color:'var(--text)',marginBottom:'8px',marginTop:'20px'}
  const pStyle:React.CSSProperties = {fontSize:'14px',lineHeight:1.9,color:'var(--text-muted)',marginBottom:'12px'}
  const liStyle:React.CSSProperties = {fontSize:'13px',lineHeight:1.9,color:'var(--text-muted)',marginBottom:'4px'}
  const sectionStyle:React.CSSProperties = {marginBottom:'40px',paddingBottom:'40px',borderBottom:'0.5px solid var(--border)'}
  const calloutStyle:React.CSSProperties = {...pStyle,fontStyle:'italic',fontSize:'12px',color:'var(--text-faint)'}
  const strongStyle:React.CSSProperties = {fontWeight:500,color:'var(--text)'}

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <Navbar />
      <main className="prose-mobile" style={{background:'var(--surface)',paddingTop:'120px',paddingBottom:'80px'}}>
        <div style={{maxWidth:'780px',margin:'0 auto',padding:'0 20px'}}>
          <p style={{fontSize:'10px',letterSpacing:'0.28em',textTransform:'uppercase',color:'#A0845C',marginBottom:'12px'}}>Transparency</p>
          <h1 style={{fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:'clamp(32px,5vw,48px)',fontWeight:300,color:'var(--text)',marginBottom:'8px'}}>Services &amp; Fees</h1>
          <p style={pStyle}><strong style={strongStyle}>Vale &amp; Mercer Ltd</strong> is a specialist residential agency, based in London. We are committed to straightforward, transparent pricing, no hidden charges, no surprises.</p>
          <p style={{...calloutStyle,marginBottom:'32px'}}>All fees on this page are shown plus VAT at the current rate of 20%, with the amount including VAT beside each one. Vale &amp; Mercer Ltd is VAT registered. VAT number: 533 9777 49. Amounts in the Fees to Tenants section are the total payable and include any VAT.</p>

          <div style={sectionStyle}>
            <h2 style={h2Style}>Landlord Services</h2>
            <p style={pStyle}>We offer three levels of lettings service, designed around how involved you want to be in managing your property.</p>
            <div style={{overflowX:'auto',marginBottom:'20px'}}>
              <table style={{...tableStyle,minWidth:'560px'}}>
                <thead><tr><th style={thStyle}>Service</th><th style={thStyle}>Tenant Find Fee</th><th style={thStyle}>Ongoing Monthly Fee</th></tr></thead>
                <tbody>
                  {[
                    ['Tenant Find Only',"7% of first year's rent plus VAT (8.4% including VAT)",'None'],
                    ['Tenant Find Only (multi-agency)',"12% of first year's rent plus VAT (14.4% including VAT)",'None'],
                    ['Rent Collection',"7% of first year's rent plus VAT (8.4% including VAT)",'7% of monthly rent collected plus VAT (8.4% including VAT)'],
                    ['Full Management',"7% of first year's rent plus VAT (8.4% including VAT)",'10% of monthly rent collected plus VAT (12% including VAT)'],
                    ['Rent Guarantee Service (add-on to Rent Collection or Full Management)','No extra fee','5% of monthly rent collected plus VAT (6% including VAT), on top of your Rent Collection or Full Management fee'],
                  ].map(([s,t,o],i)=>(
                    <tr key={i} id={s.startsWith('Rent Guarantee') ? 'rent-guarantee-service' : undefined} style={{background:i%2===0?'var(--surface)':'var(--surface-3)',scrollMarginTop:140}}>
                      <td style={{...tdStyle,fontWeight:500,color:'var(--text)'}}>{s}</td>
                      <td style={{...tdStyle,color:'#A0845C'}}>{t}</td>
                      <td style={tdStyle}>{o}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={pStyle}>Example: on a rent of £1,400 a month, the tenant find fee at 7% is £1,176 plus VAT (£1,411.20 including VAT), charged once. Full Management at 10% is £140 plus VAT (£168 including VAT) each month. Adding the Rent Guarantee Service at 5% is a further £70 plus VAT (£84 including VAT) each month, so £210 plus VAT (£252 including VAT) in total.</p>

            <h3 style={h3Style}>Tenant Find Only</h3>
            <p style={pStyle}>For landlords who are confident managing their own tenancy once a quality tenant is in place.</p>
            <ul style={{paddingLeft:'20px',marginBottom:'16px'}}>
              {['Professional property photography and written listing','Advertising on major UK property portals and the Vale & Mercer website','Full tenant marketing and enquiry handling','Accompanied viewings','Full tenant referencing, including credit checks, income verification, employment and previous landlord references','Right to Rent compliance checks','Anti-money laundering (AML) and sanctions screening','Tenancy agreement preparation','Collection and registration of the tenancy deposit with an approved deposit protection scheme','Service of all legally required pre-tenancy documents','Key handover'].map(item=>(
                <li key={item} style={liStyle}>{item}</li>
              ))}
            </ul>

            <h3 style={h3Style}>Rent Collection</h3>
            <p style={pStyle}>Everything in Tenant Find Only, plus:</p>
            <ul style={{paddingLeft:'20px',marginBottom:'16px'}}>
              {['Monthly rent collection and reconciliation','Rent arrears chasing and prompt landlord notification','Monthly rent statements','Annual rental income summary'].map(item=>(
                <li key={item} style={liStyle}>{item}</li>
              ))}
            </ul>
            <p style={calloutStyle}>Also available as a standalone service for landlords who have already placed a tenant and wish to transfer rent collection to Vale &amp; Mercer. Please contact us to discuss.</p>

            <h3 style={h3Style}>Full Management</h3>
            <p style={pStyle}>Everything in Rent Collection, plus:</p>
            <ul style={{paddingLeft:'20px',marginBottom:'16px'}}>
              {[
                'A dedicated property manager as your single point of contact',
                'Property inspections every six months',
                'Maintenance coordination: contractor liaison, approval and supervision on your behalf',
                '24/7 emergency out-of-hours contact',
                'Preparation and service of routine legal notices. Section 8 notices are charged as set out under Additional Landlord Services',
                'Proactive rent review and compliance reminders: EPC, Gas Safety and EICR renewal dates',
                'Check-out inspection and tenancy deposit return management',
              ].map(item=>(
                <li key={item} style={liStyle}>{item}</li>
              ))}
            </ul>

            <h3 style={h3Style}>Pre-Tenancy Compliance</h3>
            <p style={pStyle}>Certain certificates are a legal requirement before a property can be let. Where you do not already hold valid, in-date certificates, we can arrange them on your behalf through vetted, accredited contractors. We hold copies on file and track your compliance dates.</p>
            <div style={{overflowX:'auto',marginBottom:'12px'}}>
              <table style={{...tableStyle,minWidth:'560px'}}>
                <thead><tr><th style={thStyle}>Certificate</th><th style={thStyle}>When required</th><th style={thStyle}>Fee</th></tr></thead>
                <tbody>
                  {[
                    ['Energy Performance Certificate (EPC)','Before marketing. Valid for 10 years. Minimum band E now. The government intends to raise the minimum to band C for all tenancies by 1 October 2030, subject to legislation.','£120 plus VAT (£144 including VAT)'],
                    ['Gas Safety Record (CP12)','Every year, where there is a gas appliance','£100 plus VAT (£120 including VAT)'],
                    ['Electrical Installation Condition Report (EICR)','Every 5 years','£140 plus VAT (£168 including VAT)'],
                    ['Legionella Risk Assessment','Landlords have a legal duty to assess the risk','£85 plus VAT (£102 including VAT)'],
                    ['Smoke and carbon monoxide alarm supply and fit','Smoke alarms on every storey. Carbon monoxide alarms in any room with a fixed combustion appliance, excluding gas cookers.','At cost, as charged by the contractor'],
                  ].map(([c,w,f],i)=>(
                    <tr key={i} style={{background:i%2===0?'var(--surface)':'var(--surface-3)'}}>
                      <td style={{...tdStyle,fontWeight:500}}>{c}</td>
                      <td style={tdStyle}>{w}</td>
                      <td style={{...tdStyle,color:'#A0845C'}}>{f}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={calloutStyle}>Certificate fees cover arranging the inspection, the contractor&apos;s work and issuing the certificate. If we receive a fee from a contractor for introducing you, we tell you the amount before you instruct them.</p>

            <h3 style={h3Style}>Additional Landlord Services</h3>
            <p style={pStyle}>Charged only when used. We agree optional services with you in advance.</p>
            <div style={{overflowX:'auto',marginBottom:'12px'}}>
              <table style={{...tableStyle,minWidth:'600px'}}>
                <thead><tr><th style={thStyle}>Service</th><th style={thStyle}>Description</th><th style={thStyle}>Fee</th></tr></thead>
                <tbody>
                  {[
                    ['Inventory and check-in report','Independent schedule of condition and meter readings at the start of a tenancy','From £120 plus VAT (from £144 including VAT)'],
                    ['Check-out report','Independent condition report by an inventory clerk at the end of a tenancy. Full Management includes our own check-out inspection and deposit return management.','From £100 plus VAT (from £120 including VAT)'],
                    ['Refurbishment and works management','Overseeing works between tenancies, from sourcing contractors to sign-off','10% of works value plus VAT (12% including VAT)'],
                    ['Non-resident landlord handling','Operating the HMRC Non-Resident Landlord scheme where it applies: tax deduction, quarterly returns and the annual certificate. We do not give tax advice.','£100 per year plus VAT (£120 including VAT)'],
                    ['Rent review',"Reviewing the rent, serving any rent increase notice and recording any change agreed with the existing tenant. Full Management only.","5.25% of 12 months' rent plus VAT (6.3% including VAT)"],
                    ['New tenant (re-let)','Finding a replacement tenant during a managed tenancy. Charged on the same basis as the tenant find fee.',"7% of first year's rent plus VAT (8.4% including VAT)"],
                    ['Section 8 notice','Preparing and serving a notice under section 8 of the Housing Act 1988.','£150 per notice plus VAT (£180 including VAT)'],
                    ['Deposit dispute',"Preparing and presenting the landlord's evidence in a tenancy deposit dispute.",'£150 plus VAT (£180 including VAT)'],
                    ['Void management','Optional. Managing the property during a void period at your request. Void checks every four months are included in Full Management.','£200 per month plus VAT (£240 including VAT)'],
                    ['Rent Guarantee Service','Optional add-on to Rent Collection or Full Management. Rent protection for eligible tenancies, provided under a policy held in our name, subject to tenant referencing, cover limits and the Rent Guarantee Service terms, which we give you before you sign. This is not an insurance product sold to you.','5% of monthly rent collected plus VAT (6% including VAT), on top of your Rent Collection or Full Management fee'],
                  ].map(([s,d,f],i)=>(
                    <tr key={i} style={{background:i%2===0?'var(--surface)':'var(--surface-3)'}}>
                      <td style={{...tdStyle,fontWeight:500}}>{s}</td>
                      <td style={tdStyle}>{d}</td>
                      <td style={{...tdStyle,color:'#A0845C'}}>{f}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={sectionStyle}>
            <h2 style={h2Style}>Residential Sales</h2>
            <div style={{background:'#34302B',padding:'20px 24px',marginBottom:'16px',display:'inline-block',borderRadius:'var(--radius-lg)'}}>
              <p style={{fontSize:'13px',color:'rgba(242,239,233,0.6)',marginBottom:'4px'}}>Fee</p>
              <p style={{fontFamily:'Cormorant Garamond,Georgia,serif',fontSize:'22px',fontWeight:300,color:'#F2EFE9',lineHeight:1.4}}>1.5% of the agreed sale price plus VAT (1.8% including VAT), per property, on a sole agency basis. 2.0% plus VAT (2.4% including VAT) on a multi-agency basis.</p>
            </div>
            <p style={pStyle}>Example: on a sale at £500,000, the sole agency fee is £7,500 plus VAT (£9,000 including VAT).</p>
            <p style={pStyle}>Vale &amp; Mercer Ltd accepts residential sales instructions on a selective basis. Please contact us to discuss your requirements.</p>
          </div>

          <div style={sectionStyle}>
            <h2 style={h2Style}>Fees to Tenants</h2>
            <p style={pStyle}>Under the <strong style={strongStyle}>Tenant Fees Act 2019</strong>, most charges to tenants are prohibited by law. Vale &amp; Mercer Ltd only collects the following permitted payments. The amounts below are the total payable by the tenant and include any VAT.</p>

            <h3 style={h3Style}>Holding Deposit</h3>
            <p style={pStyle}>A maximum of one week&apos;s rent, payable to reserve a property whilst referencing is completed. Once the tenancy begins, this is applied to your first month&apos;s rent or tenancy deposit.</p>
            <p style={pStyle}>The holding deposit may be retained if you:</p>
            <ul style={{paddingLeft:'20px',marginBottom:'16px'}}>
              {['withdraw your application before the tenancy begins','fail a Right to Rent check','provide false or materially misleading information during the application','fail to take reasonable steps to enter the tenancy agreement by the agreed deadline'].map(item=>(
                <li key={item} style={liStyle}>{item}</li>
              ))}
            </ul>
            <p style={pStyle}>In all other circumstances, including where Vale &amp; Mercer or the landlord decides not to proceed, the holding deposit is refunded in full within 7 days. If we keep it, we tell you the reasons in writing within 7 days of our decision.</p>

            <h3 style={h3Style}>Tenancy Deposit</h3>
            <div style={{overflowX:'auto',marginBottom:'12px'}}>
              <table style={tableStyle}>
                <thead><tr><th style={thStyle}>Annual Rent</th><th style={thStyle}>Maximum Deposit</th></tr></thead>
                <tbody>
                  <tr style={{background:'var(--surface)'}}><td style={tdStyle}>Below £50,000</td><td style={{...tdStyle,color:'#A0845C',fontWeight:500}}>5 weeks&apos; rent</td></tr>
                  <tr style={{background:'var(--surface-3)'}}><td style={tdStyle}>£50,000 or above</td><td style={{...tdStyle,color:'#A0845C',fontWeight:500}}>6 weeks&apos; rent</td></tr>
                </tbody>
              </table>
            </div>
            <p style={pStyle}>We protect your deposit in an approved government-backed scheme within 30 days of receiving it. In the same period we give you the scheme details and the prescribed information.</p>

            <h3 style={h3Style}>Permitted Charges</h3>
            <div style={{overflowX:'auto',marginBottom:'12px'}}>
              <table style={{...tableStyle,minWidth:'600px'}}>
                <thead><tr><th style={thStyle}>Charge</th><th style={thStyle}>When it applies</th><th style={thStyle}>Amount</th><th style={thStyle}>Applies per</th></tr></thead>
                <tbody>
                  {[
                    ['Late rent','Rent 14+ days overdue','3% above Bank of England base rate','Tenancy'],
                    ['Lost keys / security device','If you lose keys or a fob','Reasonable cost of replacement, with a receipt','Tenancy'],
                    ['Tenancy variation','If you request a change, e.g. adding a new flatmate','£50, or our reasonable costs if higher, with evidence','Tenancy'],
                    ['Utilities, council tax, TV licence and communications','Where your tenancy agreement makes you responsible','Paid to the provider, or the amount charged, with evidence','Tenancy'],
                  ].map(([c,w,a,p],i)=>(
                    <tr key={i} style={{background:i%2===0?'var(--surface)':'var(--surface-3)'}}>
                      <td style={{...tdStyle,fontWeight:500}}>{c}</td>
                      <td style={tdStyle}>{w}</td>
                      <td style={{...tdStyle,color:'#A0845C'}}>{a}</td>
                      <td style={tdStyle}>{p}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={pStyle}><strong style={strongStyle}>Ending your tenancy.</strong> All assured tenancies are now periodic. There is no fixed term. You may end your tenancy at any time by giving at least two months&apos; written notice, or earlier if your landlord agrees in writing. Rent remains payable to the end of your notice period. We do not charge any fee for ending a tenancy.</p>
            <p style={pStyle}><strong style={strongStyle}>Rent and offers.</strong> We advertise each property at a fixed rent. We do not invite or accept offers above it. We do not ask for or accept any rent before the tenancy agreement is signed. After signing and before the tenancy starts, we ask for no more than one month&apos;s rent, or 28 days&apos; rent if rent is not paid monthly.</p>
            <p style={calloutStyle}>All other fees, including referencing, credit checks, administration, check-out and renewal fees, are <strong style={{fontWeight:500}}>prohibited</strong> under the Tenant Fees Act 2019. Vale &amp; Mercer Ltd does not charge tenants for any of these.</p>
          </div>

          <div style={sectionStyle}>
            <h2 style={h2Style}>Regulatory &amp; Compliance</h2>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,280px),1fr))',gap:'2px',background:'var(--border-strong)'}}>
              {[
                {title:'Redress Scheme',body:(<>Vale &amp; Mercer Ltd is a member of the Property Redress Scheme (PRS), membership number PRS058796. If we are unable to resolve your complaint internally, you may refer it to the PRS free of charge. Full details are in our <Link href="/complaints" style={{color:'#A0845C'}}>Complaints Policy.</Link></>)},
                {title:'Client Money Protection',body:(<>Vale &amp; Mercer Ltd holds client money in a designated client account, separate from business funds. We are a member of the Propertymark Client Money Protection scheme, an approved scheme under the Client Money Protection Schemes for Property Agents (Requirement to Belong to a Scheme etc.) Regulations 2019. Our certificate number is C0142555. Our certificate and our Client Money Handling Procedure are published on our website, and we give a free copy of the certificate to anyone who asks. We follow the Propertymark Conduct and Membership Rules, which are published at propertymark.co.uk.</>)},
                {title:'Anti-Money Laundering',body:(<>Vale &amp; Mercer Ltd is registered with HMRC for anti-money laundering supervision under the Money Laundering Regulations 2017. We conduct identity, ownership and sanctions checks as required by law on our clients and on other parties to a transaction.</>)},
                {title:'Referral Fees',body:(<>We may receive a fee from developers and other providers when we introduce clients to them. We tell you about every fee, and its amount or an estimate, before you decide. A fee never changes what we recommend, and you are always free to use another provider.</>)},
              ].map(item=>(
                <div key={item.title} style={{background:'var(--surface)',padding:'24px'}}>
                  <h3 style={{...h3Style,marginTop:0,fontSize:'16px'}}>{item.title}</h3>
                  <p style={{...pStyle,marginBottom:0,fontSize:'13px'}}>{item.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={sectionStyle}>
            <h2 style={h2Style}>Company Information</h2>
            <div style={{overflowX:'auto',marginBottom:'12px'}}>
              <table style={tableStyle}>
                <thead><tr><th style={thStyle}>Field</th><th style={thStyle}>Detail</th></tr></thead>
                <tbody>
                  {[
                    ['Registered Name','Vale & Mercer Ltd'],
                    ['Registered In','England and Wales'],
                    ['Company Number','17212434'],
                    ['VAT Number','533 9777 49'],
                    ['Registered Address','124 City Road, London EC1V 2NX'],
                    ['ICO Registration','ZC155397'],
                    ['Email','info@valeandmercer.co.uk'],
                    ['HMRC AML Supervision','XCML00000221375'],
                    ['Property Redress Scheme','Member, PRS058796'],
                    ['Client Money Protection','Propertymark, certificate C0142555'],
                  ].map(([field,detail],i)=>(
                    <tr key={i} style={{background:i%2===0?'var(--surface)':'var(--surface-3)'}}>
                      <td style={{...tdStyle,fontWeight:500,color:'var(--text)'}}>{field}</td>
                      <td style={tdStyle}>{detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{borderTop:'0.5px solid var(--border)',paddingTop:'24px',fontSize:'11px',color:'var(--text-faint)',lineHeight:1.8}}>
            <p>This fee schedule was last reviewed and published: December 2026. Version 1.2.</p>
            <p>For a no-obligation consultation, please <Link href="/valuations" style={{color:'#A0845C'}}>contact us</Link>.</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
